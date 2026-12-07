import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { publicLoanRequestsTable } from "@/lib/schema";

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, message: "Non autoris\u00e9" }, { status: 401 });
    }
    const requests = await db
      .select()
      .from(publicLoanRequestsTable)
      .orderBy(desc(publicLoanRequestsTable.createdAt));
    return NextResponse.json({ success: true, requests });
  } catch (error) {
    console.error("Erreur chargement des demandes publiques :", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ success: false, message: "Non autoris\u00e9" }, { status: 401 });
    }
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("id" in body) || !("status" in body)) {
      return NextResponse.json({ success: false, message: "Donn\u00e9es invalides" }, { status: 400 });
    }
    const { id, status } = body;
    if (typeof id !== "string" || status !== "contacted") {
      return NextResponse.json({ success: false, message: "Donn\u00e9es invalides" }, { status: 400 });
    }
    const [updated] = await db
      .update(publicLoanRequestsTable)
      .set({ status: "contacted" })
      .where(and(eq(publicLoanRequestsTable.id, id), eq(publicLoanRequestsTable.status, "pending")))
      .returning({ id: publicLoanRequestsTable.id });
    if (updated) return NextResponse.json({ success: true });

    const [existing] = await db
      .select({ status: publicLoanRequestsTable.status })
      .from(publicLoanRequestsTable)
      .where(eq(publicLoanRequestsTable.id, id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ success: false, message: "Demande introuvable" }, { status: 404 });
    }
    if (existing.status === "contacted") return NextResponse.json({ success: true });
    return NextResponse.json({ success: false, message: "Le statut ne peut plus \u00eatre modifi\u00e9." }, { status: 409 });
  } catch (error) {
    console.error("Erreur mise à jour demande publique :", error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}