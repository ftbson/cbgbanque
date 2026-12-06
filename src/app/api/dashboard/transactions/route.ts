import { randomUUID } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getApprovedUser } from "@/lib/auth";
import { getOrCreateAccount } from "@/lib/dashboard-data";
import { db } from "@/lib/db";
import { accountsTable, notificationsTable, transactionsTable, usersTable, withdrawalRequestsTable } from "@/lib/schema";
import { sendTransferInitiatedAdminEmail, sendTransferRequestEmail } from "@/lib/mail";
import { getLocaleFromRequest, getTransferMessages, localizeTransferDescription } from "@/lib/messages";

function parseAmountCents(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const normalized = String(value).trim().replace(",", ".");
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const [whole, fraction = ""] = normalized.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}

export async function GET(request: Request) {
  try {
    const copy = getTransferMessages(getLocaleFromRequest(request));
    const user = await getApprovedUser();
    if (!user) return NextResponse.json({ success: false, message: copy.auth }, { status: 401 });

    const requestUrl = new URL(request.url);
    const offsetValue = Number(requestUrl.searchParams.get("offset") ?? 0);
    if (!Number.isSafeInteger(offsetValue) || offsetValue < 0 || offsetValue > 1000000) {
      return NextResponse.json({ success: false, message: copy.invalidOffset }, { status: 400 });
    }

    const [account, [userData], transactions, recentTransfers] = await Promise.all([
      getOrCreateAccount(user.id),
      db.select({ transfersBlocked: usersTable.transfersBlocked, status: usersTable.status })
        .from(usersTable)
        .where(eq(usersTable.id, user.id))
        .limit(1),
      db.select().from(transactionsTable)
        .where(eq(transactionsTable.userId, user.id))
        .orderBy(desc(transactionsTable.createdAt))
        .limit(100)
        .offset(offsetValue),
      db.select({
        id: withdrawalRequestsTable.id,
        recipientName: withdrawalRequestsTable.recipientName,
        iban: withdrawalRequestsTable.iban,
        bic: withdrawalRequestsTable.bic,
        amountCents: withdrawalRequestsTable.amountCents,
        description: withdrawalRequestsTable.description,
        status: withdrawalRequestsTable.status,
        createdAt: withdrawalRequestsTable.createdAt,
      })
        .from(withdrawalRequestsTable)
        .where(eq(withdrawalRequestsTable.userId, user.id))
        .orderBy(desc(withdrawalRequestsTable.createdAt))
        .limit(10),
    ]);
    const localizedTransactions = transactions.map((transaction) => ({
      ...transaction,
      description: localizeTransferDescription(transaction.description, transaction.status, copy),
    }));
    const localizedTransfers = recentTransfers.map((transfer) => ({
      ...transfer,
      description: transfer.description === "Virement bancaire SEPA" ? copy.sepaDescription : transfer.description,
    }));
    return NextResponse.json({
      success: true,
      availableBalanceCents: account.balanceCents - account.reservedCents,
      currency: account.currency,
      transfersBlocked: userData?.transfersBlocked === 1,
      isAccountBlocked: userData?.status === "blocked",
      transactions: localizedTransactions,
      recentTransfers: localizedTransfers,
      hasMore: transactions.length === 100,
    });
  } catch (error) {
    console.error("Erreur lors du chargement des opérations :", error);
    return NextResponse.json({ success: false, message: getTransferMessages(getLocaleFromRequest(request)).serverError }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getApprovedUser();
    if (!user) return NextResponse.json({ success: false, message: getTransferMessages(getLocaleFromRequest(request)).auth }, { status: 401 });

    const [userInfo] = await db
      .select({
        status: usersTable.status,
        transfersBlocked: usersTable.transfersBlocked,
        email: usersTable.email,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
        signupLocale: usersTable.signupLocale,
      })
      .from(usersTable)
      .where(eq(usersTable.id, user.id))
      .limit(1);

    const fallbackLocale = userInfo?.signupLocale.toLowerCase() === "de" ? "de" : userInfo?.signupLocale.toLowerCase() === "es" ? "es" : "fr";
    const locale = getLocaleFromRequest(request, fallbackLocale);
    const copy = getTransferMessages(locale);

    if (userInfo?.status === "blocked") {
      return NextResponse.json({
        success: false,
        message: copy.blockedAccount,
      }, { status: 403 });
    }

    if (userInfo?.transfersBlocked === 1) {
      return NextResponse.json({
        success: false,
        message: copy.blockedTransfers,
      }, { status: 403 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("recipientName" in body) || !("iban" in body)) {
      return NextResponse.json({ success: false, message: copy.invalidRequest }, { status: 400 });
    }

    const { recipientName, iban, bic, amount, description } = body as Record<string, unknown>;

    if (
      typeof recipientName !== "string" ||
      typeof iban !== "string" ||
      (bic !== undefined && typeof bic !== "string") ||
      (description !== undefined && typeof description !== "string")
    ) {
      return NextResponse.json({ success: false, message: copy.invalidRecipient }, { status: 400 });
    }

    const cleanRecipient = recipientName.trim();
    const cleanIban = iban.replace(/\s/g, "").toUpperCase();
    const cleanBic = typeof bic === "string" ? bic.trim().toUpperCase() : "";
    const amountCents = parseAmountCents(amount);
    const cleanDescription = (typeof description === "string" ? description.trim() : "") || copy.sepaDescription;

    if (
      !cleanRecipient ||
      cleanRecipient.length > 120 ||
      !cleanIban ||
      cleanIban.length > 34 ||
      cleanBic.length > 11 ||
      !amountCents ||
      cleanDescription.length > 120
    ) {
      return NextResponse.json({ success: false, message: copy.incomplete }, { status: 400 });
    }

    const account = await getOrCreateAccount(user.id);
    const id = randomUUID();
    const createdAt = new Date().toISOString();
    const recorded = await db.transaction(async (tx) => {
      const reserved = await tx
        .update(accountsTable)
        .set({ reservedCents: sql`${accountsTable.reservedCents} + ${amountCents}` })
        .where(and(
          eq(accountsTable.userId, user.id),
          sql`${accountsTable.balanceCents} - ${accountsTable.reservedCents} >= ${amountCents}`,
        ))
        .returning({ userId: accountsTable.userId });

      if (reserved.length === 0) return false;

      await tx.insert(withdrawalRequestsTable).values({
        id,
        userId: user.id,
        recipientName: cleanRecipient,
        iban: cleanIban,
        bic: cleanBic,
        amountCents,
        description: cleanDescription,
        otpCode: "",
        haltPercent: 75,
        haltMessage: copy.defaultHalt,
        errorCode: "ERR_SEPA_75",
        status: "pending_review",
        createdAt,
      });

      await tx.insert(transactionsTable).values({
        id: randomUUID(),
        userId: user.id,
        type: "withdrawal_request",
        relatedId: id,
        description: copy.transferDescription(cleanRecipient),
        amountCents,
        currency: account.currency,
        status: "pending",
        createdAt,
      });

      await tx.insert(notificationsTable).values({
        id: randomUUID(),
        userId: user.id,
        type: "transaction",
        title: copy.title,
        message: copy.pending,
        createdAt,
      });
      return true;
    });

    if (!recorded) {
      return NextResponse.json({
        success: false,
        message: copy.insufficient(((account.balanceCents - account.reservedCents) / 100).toFixed(2)),
      }, { status: 409 });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail && userInfo) {
      try {
        await sendTransferInitiatedAdminEmail(
          adminEmail,
          userInfo.firstName,
          userInfo.lastName,
          userInfo.email,
          (amountCents / 100).toFixed(2),
          account.currency,
          cleanRecipient,
          cleanIban
        );
      } catch (emailError) {
        console.error("Email admin notification failed:", emailError);
      }
    }

    if (userInfo) {
      try {
        await sendTransferRequestEmail(
          userInfo.email,
          userInfo.firstName,
          (amountCents / 100).toFixed(2),
          account.currency,
          cleanRecipient,
          locale,
        );
      } catch (emailError) {
        console.error("Transfer confirmation email failed:", emailError);
      }
    }

    return NextResponse.json({
      success: true,
      requestId: id,
      message: copy.queued,
    });
  } catch (error) {
    console.error("Erreur lors de la préparation du virement :", error);
    return NextResponse.json({ success: false, message: getTransferMessages(getLocaleFromRequest(request)).serverError }, { status: 500 });
  }
}
