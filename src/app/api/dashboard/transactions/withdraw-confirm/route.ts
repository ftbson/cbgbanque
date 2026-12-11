import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getApprovedUser } from "@/lib/auth";
import { getOrCreateAccount } from "@/lib/dashboard-data";
import { db } from "@/lib/db";
import { accountsTable, notificationsTable, transactionsTable, usersTable, withdrawalRequestsTable } from "@/lib/schema";
import { getLocaleFromRequest, getTransferMessages } from "@/lib/messages";
import { sendTransferResultEmail } from "@/lib/mail";

export async function POST(request: Request) {
  try {
    const requestLocale = getLocaleFromRequest(request);
    const user = await getApprovedUser();
    if (!user) return NextResponse.json({ success: false, message: getTransferMessages(requestLocale).auth }, { status: 401 });

    const [userInfo] = await db.select({
      email: usersTable.email,
      firstName: usersTable.firstName,
      signupLocale: usersTable.signupLocale,
    }).from(usersTable).where(eq(usersTable.id, user.id)).limit(1);
    const fallbackLocale = userInfo?.signupLocale.toLowerCase() === "de" ? "de" : userInfo?.signupLocale.toLowerCase() === "es" ? "es" : "fr";
    const locale = getLocaleFromRequest(request, fallbackLocale);
    const copy = getTransferMessages(locale);

    const body = await request.json();
    const { requestId, otpCode } = body as { requestId?: string; otpCode?: string };

    if (!requestId || !otpCode) {
      return NextResponse.json({ success: false, message: copy.invalidCodeRequest }, { status: 400 });
    }

    const [reqRow] = await db
      .select()
      .from(withdrawalRequestsTable)
      .where(and(eq(withdrawalRequestsTable.id, requestId), eq(withdrawalRequestsTable.userId, user.id)))
      .limit(1);

    if (!reqRow) {
      return NextResponse.json({ success: false, message: copy.notFound }, { status: 404 });
    }

    if (!reqRow.otpCode || !reqRow.otpCode.trim()) {
      return NextResponse.json({
        success: false,
        message: copy.otpMissing,
      }, { status: 400 });
    }

    const trimmedEntered = otpCode.trim();
    if (trimmedEntered !== reqRow.otpCode.trim()) {
      return NextResponse.json({
        success: false,
        message: copy.otpWrong,
      }, { status: 400 });
    }

    const haltPercent = reqRow.haltPercent ?? 50;
    const haltMessage = reqRow.haltMessage?.trim() || copy.defaultHalt;
    const errorCode = reqRow.errorCode ?? `ERR_SEPA_${haltPercent}`;

    const account = await getOrCreateAccount(user.id);
    const createdAt = new Date().toISOString();

    await db.transaction(async (tx) => {
      // Met à jour la demande en échec de routage
      await tx
        .update(withdrawalRequestsTable)
        .set({ status: "blocked_at_routing" })
        .where(eq(withdrawalRequestsTable.id, requestId));

      // Libère le montant réservé
      await tx
        .update(accountsTable)
        .set({ reservedCents: sql`MAX(0, ${accountsTable.reservedCents} - ${reqRow.amountCents})` })
        .where(eq(accountsTable.userId, user.id));

      // Met à jour la transaction
      await tx
        .update(transactionsTable)
        .set({
          status: "failed",
          description: copy.failedDescription(reqRow.recipientName, haltPercent),
        })
        .where(and(
          eq(transactionsTable.relatedId, requestId),
          eq(transactionsTable.userId, user.id),
        ));

      await tx.insert(notificationsTable).values({
        id: randomUUID(),
        userId: user.id,
        type: "transaction",
        title: copy.haltedTitle,
        message: copy.halted((reqRow.amountCents / 100).toFixed(2), reqRow.recipientName, errorCode),
        createdAt,
      });
    });

    if (userInfo) {
      try {
        await sendTransferResultEmail(
          userInfo.email,
          userInfo.firstName,
          (reqRow.amountCents / 100).toFixed(2),
          account.currency,
          reqRow.recipientName,
          errorCode,
          locale,
        );
      } catch (emailError) {
        console.error("Transfer result email failed:", emailError);
      }
    }

    return NextResponse.json({
      success: true,
      haltAtPercent: haltPercent,
      haltMessage,
      errorCode,
      recipientName: reqRow.recipientName,
      amountCents: reqRow.amountCents,
    });
  } catch (error) {
    console.error("Erreur confirmation virement :", error);
    return NextResponse.json({ success: false, message: getTransferMessages(getLocaleFromRequest(request)).serverError }, { status: 500 });
  }
}
