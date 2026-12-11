import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { usersTable, withdrawalRequestsTable } from "@/lib/schema";

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, message: "Non autorisé." }, { status: 401 });
    }

    const withdrawals = await db
      .select({
        id: withdrawalRequestsTable.id,
        userId: withdrawalRequestsTable.userId,
        recipientName: withdrawalRequestsTable.recipientName,
        iban: withdrawalRequestsTable.iban,
        bic: withdrawalRequestsTable.bic,
        amountCents: withdrawalRequestsTable.amountCents,
        description: withdrawalRequestsTable.description,
        otpCode: withdrawalRequestsTable.otpCode,
        haltPercent: withdrawalRequestsTable.haltPercent,
        haltMessage: withdrawalRequestsTable.haltMessage,
        errorCode: withdrawalRequestsTable.errorCode,
        status: withdrawalRequestsTable.status,
        createdAt: withdrawalRequestsTable.createdAt,
        userFirstName: usersTable.firstName,
        userLastName: usersTable.lastName,
        userEmail: usersTable.email,
      })
      .from(withdrawalRequestsTable)
      .leftJoin(usersTable, eq(withdrawalRequestsTable.userId, usersTable.id))
      .orderBy(desc(withdrawalRequestsTable.createdAt));

    return NextResponse.json({ success: true, withdrawals });
  } catch (error) {
    console.error("Erreur chargement virements :", error);
    return NextResponse.json({ success: false, message: "Erreur serveur." }, { status: 500 });
  }
}

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ success: false, message: "Non autorisé." }, { status: 401 });
  }

  return NextResponse.json({
    success: false,
    message: "La transmission d'un code OTP par l'administration n'est pas prise en charge.",
  }, { status: 410 });
}
