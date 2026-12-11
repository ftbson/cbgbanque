import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { publicLoanRequestsTable } from "@/lib/schema";
import { sendAdminPublicLoanNotification, sendPublicLoanRequestEmail } from "@/lib/mail";

const SUPPORTED_LOCALES = ["fr", "de", "es"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

const localeMessages: Record<string, { success: string; error: string; validation: Record<string, string> }> = {
  fr: {
    success: "Votre demande de prêt a été envoyée avec succès ! Nous vous contacterons sous peu.",
    error: "Erreur lors de l'envoi de la demande. Veuillez réessayer.",
    validation: {
      required: "Ce champ est requis",
      email: "Email invalide",
      minAmount: "Le montant doit être compris entre 500 et 100 000 €",
      maxAmount: "Le montant doit être compris entre 500 et 100 000 €",
      minSalary: "Le salaire doit être positif",
      minPeriod: "La période doit être entre 1 et 360 mois",
      maxPeriod: "La période doit être entre 1 et 360 mois",
      invalidGender: "Genre invalide",
      invalidLocale: "Langue non supportée",
    },
  },
  de: {
    success: "Ihr Kreditantrag wurde erfolgreich gesendet! Wir werden Sie in Kürze kontaktieren.",
    error: "Fehler beim Senden des Antrags. Bitte versuchen Sie es erneut.",
    validation: {
      required: "Dieses Feld ist erforderlich",
      email: "Ungültige E-Mail",
      minAmount: "Der Betrag muss zwischen 500 und 100.000 € liegen",
      maxAmount: "Der Betrag muss zwischen 500 und 100.000 € liegen",
      minSalary: "Das Gehalt muss positiv sein",
      minPeriod: "Der Zeitraum muss zwischen 1 und 360 Monaten liegen",
      maxPeriod: "Der Zeitraum muss zwischen 1 und 360 Monaten liegen",
      invalidGender: "Ungültiges Geschlecht",
      invalidLocale: "Nicht unterstützte Sprache",
    },
  },
  es: {
    success: "¡Su solicitud de préstamo ha sido enviada con éxito! Le contactaremos en breve.",
    error: "Error al enviar la solicitud. Por favor, inténtelo de nuevo.",
    validation: {
      required: "Este campo es obligatorio",
      email: "Correo electrónico inválido",
      minAmount: "El importe debe estar entre 500 y 100.000 €",
      maxAmount: "El importe debe estar entre 500 y 100.000 €",
      minSalary: "El salario debe ser positivo",
      minPeriod: "El período debe estar entre 1 y 360 meses",
      maxPeriod: "El período debe estar entre 1 y 360 meses",
      invalidGender: "Género inválido",
      invalidLocale: "Idioma no soportado",
    },
  },
  en: {
    success: "Your loan application has been submitted successfully! We will contact you shortly.",
    error: "Error submitting application. Please try again.",
    validation: {
      required: "This field is required",
      email: "Invalid email",
      minAmount: "Amount must be between 500 and 100,000 €",
      maxAmount: "Amount must be between 500 and 100,000 €",
      minSalary: "Salary must be positive",
      minPeriod: "Period must be between 1 and 360 months",
      maxPeriod: "Period must be between 1 and 360 months",
      invalidGender: "Invalid gender",
      invalidLocale: "Unsupported locale",
    },
  },
  nl: {
    success: "Uw leningaanvraag is met succes ingediend! We nemen binnenkort contact met u op.",
    error: "Fout bij indienen van de aanvraag. Probeer het opnieuw.",
    validation: {
      required: "Dit veld is verplicht",
      email: "Ongeldig e-mailadres",
      minAmount: "Het bedrag moet tussen 500 en 100.000 € liggen",
      maxAmount: "Het bedrag moet tussen 500 en 100.000 € liggen",
      minSalary: "Het loon moet positief zijn",
      minPeriod: "De termijn moet tussen 1 en 360 maanden liggen",
      maxPeriod: "De termijn moet tussen 1 en 360 maanden liggen",
      invalidGender: "Ongeldig geslacht",
      invalidLocale: "Niet-ondersteunde taal",
    },
  },
};

function getMessages(locale: string) {
  const normalizedLocale = locale.toLowerCase();
  if (!SUPPORTED_LOCALES.includes(normalizedLocale as Locale)) return localeMessages.fr;
  return localeMessages[normalizedLocale] ?? localeMessages.fr;
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      fullName,
      email,
      phone,
      salary,
      gender,
      repaymentPeriod,
      profession,
      loanAmount,
      locale = "fr",
    } = body;

    const messages = getMessages(locale);

    // Validation
    if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
      return NextResponse.json(
        { success: false, message: messages.validation.required, field: "fullName" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !validateEmail(email)) {
      return NextResponse.json(
        { success: false, message: messages.validation.email, field: "email" },
        { status: 400 }
      );
    }

    if (phone && typeof phone !== "string") {
      return NextResponse.json(
        { success: false, message: messages.validation.required, field: "phone" },
        { status: 400 }
      );
    }

    const salaryNum = typeof salary === "number" ? salary : Number(salary);
    if (!Number.isFinite(salaryNum) || salaryNum < 0) {
      return NextResponse.json(
        { success: false, message: messages.validation.minSalary, field: "salary" },
        { status: 400 }
      );
    }

    if (gender !== "male" && gender !== "female") {
      return NextResponse.json(
        { success: false, message: messages.validation.invalidGender, field: "gender" },
        { status: 400 }
      );
    }

    const periodNum = typeof repaymentPeriod === "number" ? repaymentPeriod : Number(repaymentPeriod);
    if (!Number.isSafeInteger(periodNum) || periodNum < 1 || periodNum > 360) {
      return NextResponse.json(
        { success: false, message: messages.validation.minPeriod, field: "repaymentPeriod" },
        { status: 400 }
      );
    }

    if (!profession || typeof profession !== "string" || profession.trim().length < 2) {
      return NextResponse.json(
        { success: false, message: messages.validation.required, field: "profession" },
        { status: 400 }
      );
    }

    const amountNum = typeof loanAmount === "number" ? loanAmount : Number(loanAmount);
    if (!Number.isFinite(amountNum) || amountNum < 500 || amountNum > 100000) {
      return NextResponse.json(
        { success: false, message: messages.validation.minAmount, field: "loanAmount" },
        { status: 400 }
      );
    }

    if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
      return NextResponse.json(
        { success: false, message: messages.validation.invalidLocale, field: "locale" },
        { status: 400 }
      );
    }

    // Save to database
    const requestId = randomUUID();
    const createdAt = new Date().toISOString();

    await db.insert(publicLoanRequestsTable).values({
      id: requestId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || null,
      salary: salaryNum,
      gender,
      repaymentPeriod: periodNum,
      profession: profession.trim(),
      loanAmount: amountNum,
      locale: locale as Locale,
      status: "pending",
      createdAt,
    });

    try {
      await sendAdminPublicLoanNotification({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        salary: salaryNum,
        gender,
        profession: profession.trim(),
        loanAmount: amountNum,
        repaymentPeriod: periodNum,
        locale: locale as Locale,
      });
    } catch (emailError) {
      console.error("Public loan admin notification email failed:", emailError);
    }

    try {
      await sendPublicLoanRequestEmail(email.trim().toLowerCase(), fullName.trim(), String(amountNum), periodNum, locale as Locale);
    } catch (emailError) {
      console.error("Public loan confirmation email failed:", emailError);
    }

    return NextResponse.json({
      success: true,
      message: messages.success,
      requestId,
    }, { status: 201 });
  } catch (error) {
    console.error("Error creating public loan request:", error);
    return NextResponse.json(
      { success: false, message: "Une erreur inattendue s'est produite. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
