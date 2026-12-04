import { notFound } from "next/navigation";
import PublicLoanRequestForm from "@/components/PublicLoanRequestForm";

type PublicLoanLocale = "fr" | "de" | "es" | "en" | "nl";

const supportedLocales = ["fr", "de", "es", "nl", "en"] as const;

export default async function LocalizedLoanRequestPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: requestedLocale } = await params;
  const locale = requestedLocale.toLowerCase();

  if (!supportedLocales.includes(locale as PublicLoanLocale)) notFound();

  return <PublicLoanRequestForm locale={locale as PublicLoanLocale} />;
}
