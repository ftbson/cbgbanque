import { notFound } from "next/navigation";
import LoanRequestForm, { type LoanFormLocale } from "@/components/LoanRequestForm";

const supportedLocales = ["fr", "de", "es", "nl", "en"] as const;

export default async function LocalizedLoanRequestPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale.toLowerCase();

  if (!supportedLocales.includes(locale as LoanFormLocale)) notFound();

  return <LoanRequestForm locale={locale as LoanFormLocale} />;
}
