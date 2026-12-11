import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { usersTable, withdrawalRequestsTable } from "@/lib/schema";
import { sendTransferOtpEmail } from "@/lib/mail";

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, message: "Non autorisé." }, { status: 401 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("withdrawalId" in body)) {
      return NextResponse.json({ success: false, message: "ID du virement requis." }, { status: 400 });
    }
    const withdrawalId = (body as { withdrawalId?: unknown }).withdrawalId;
    if (typeof withdrawalId !== "string" || !withdrawalId.trim()) {
      return NextResponse.json({ success: false, message: "ID du virement requis." }, { status: 400 });
    }

    const [withdrawal] = await db
      .select({
        id: withdrawalRequestsTable.id,
        recipientName: withdrawalRequestsTable.recipientName,
        amountCents: withdrawalRequestsTable.amountCents,
        otpCode: withdrawalRequestsTable.otpCode,
        email: usersTable.email,
        firstName: usersTable.firstName,
        signupLocale: usersTable.signupLocale,
      })
      .from(withdrawalRequestsTable)
      .leftJoin(usersTable, eq(withdrawalRequestsTable.userId, usersTable.id))
      .where(eq(withdrawalRequestsTable.id, withdrawalId))
      .limit(1);

    if (!withdrawal || !withdrawal.email || !withdrawal.otpCode) {
      return NextResponse.json({ success: false, message: "Code ou destinataire introuvable." }, { status: 404 });
    }

    const locale = withdrawal.signupLocale === "ES" ? "es" : withdrawal.signupLocale === "DE" ? "de" : "fr";
    await sendTransferOtpEmail(
      withdrawal.email,
      withdrawal.firstName || "client",
      withdrawal.otpCode,
      (withdrawal.amountCents / 100).toFixed(2),
      withdrawal.recipientName,
      locale,
    );

    return NextResponse.json({ success: true, message: "Code envoyé au client.", otpCode: withdrawal.otpCode });
  } catch (error) {
    console.error("Erreur envoi OTP virement :", error);
    return NextResponse.json({ success: false, message: "Impossible d'envoyer le code." }, { status: 500 });
  }
}
