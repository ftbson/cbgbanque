"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type LoanFormLocale = "fr" | "de" | "es" | "nl" | "en";
type LoanStatus = "pending" | "approved" | "rejected";

interface LoanRequest {
  id: string;
  amount: number;
  durationMonths: number;
  purpose: string;
  status: LoanStatus;
  createdAt: string;
}

interface LoanResponse {
  loans?: LoanRequest[];
  currency?: string;
}

interface LoanCopy {
  title: string;
  back: string;
  formTitle: string;
  disclaimer: string;
  amount: string;
  duration: string;
  purpose: string;
  submit: string;
  submitting: string;
  history: string;
  month: string;
  loadError: string;
  submitError: string;
  submitSuccess: string;
  status: Record<LoanStatus, string>;
}

const copy: Record<LoanFormLocale, LoanCopy> = {
  fr: {
    title: "Demande de financement",
    back: "Retour au tableau de bord",
    formTitle: "Enregistrer une demande",
    disclaimer: "Les conditions, taux et frais ne sont pas configur\u00e9s. Cette demande ne constitue pas une offre de cr\u00e9dit et aucun fonds ne sera cr\u00e9dit\u00e9 automatiquement.",
    amount: "Montant demand\u00e9",
    duration: "Dur\u00e9e souhait\u00e9e (mois)",
    purpose: "Motif de la demande",
    submit: "Enregistrer la demande",
    submitting: "Enregistrement\u2026",
    history: "Mes demandes",
    month: "mois",
    loadError: "Impossible de charger les demandes.",
    submitError: "Impossible d'enregistrer la demande. Veuillez r\u00e9essayer.",
    submitSuccess: "Demande enregistr\u00e9e.",
    status: { pending: "En attente", approved: "Demande accept\u00e9e", rejected: "Demande refus\u00e9e" },
  },
  de: {
    title: "Kreditantrag",
    back: "Zur\u00fcck zum Dashboard",
    formTitle: "Antrag einreichen",
    disclaimer: "Konditionen, Zinss\u00e4tze und Geb\u00fchren sind nicht festgelegt. Dieser Antrag ist kein Kreditangebot. Es wird kein Geld automatisch gutgeschrieben.",
    amount: "Gew\u00fcnschter Betrag",
    duration: "Gew\u00fcnschte Laufzeit (Monate)",
    purpose: "Grund des Antrags",
    submit: "Antrag einreichen",
    submitting: "Wird eingereicht\u2026",
    history: "Meine Antr\u00e4ge",
    month: "Monate",
    loadError: "Antr\u00e4ge konnten nicht geladen werden.",
    submitError: "Der Antrag konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.",
    submitSuccess: "Antrag gespeichert.",
    status: { pending: "Ausstehend", approved: "Antrag genehmigt", rejected: "Antrag abgelehnt" },
  },
  es: {
    title: "Solicitud de financiaci\u00f3n",
    back: "Volver al panel",
    formTitle: "Registrar una solicitud",
    disclaimer: "Las condiciones, los tipos de inter\u00e9s y las comisiones no est\u00e1n configurados. Esta solicitud no constituye una oferta de cr\u00e9dito y no se abonar\u00e1n fondos autom\u00e1ticamente.",
    amount: "Importe solicitado",
    duration: "Duraci\u00f3n deseada (meses)",
    purpose: "Motivo de la solicitud",
    submit: "Registrar la solicitud",
    submitting: "Registrando\u2026",
    history: "Mis solicitudes",
    month: "meses",
    loadError: "No se pudieron cargar las solicitudes.",
    submitError: "No se pudo guardar la solicitud. Int\u00e9ntelo de nuevo.",
    submitSuccess: "Solicitud registrada.",
    status: { pending: "Pendiente", approved: "Solicitud aceptada", rejected: "Solicitud rechazada" },
  },
  nl: {
    title: "Financieringsaanvraag",
    back: "Terug naar het dashboard",
    formTitle: "Aanvraag indienen",
    disclaimer: "Voorwaarden, rentetarieven en kosten zijn nog niet vastgesteld. Deze aanvraag is geen kredietaanbod. Er wordt niet automatisch geld op uw rekening gestort.",
    amount: "Gewenst bedrag",
    duration: "Gewenste looptijd (maanden)",
    purpose: "Reden van de aanvraag",
    submit: "Aanvraag indienen",
    submitting: "Bezig met indienen\u2026",
    history: "Mijn aanvragen",
    month: "maanden",
    loadError: "De aanvragen konden niet worden geladen.",
    submitError: "De aanvraag kon niet worden opgeslagen. Probeer het opnieuw.",
    submitSuccess: "Aanvraag opgeslagen.",
    status: { pending: "In behandeling", approved: "Aanvraag goedgekeurd", rejected: "Aanvraag afgewezen" },
  },
  en: {
    title: "Loan application",
    back: "Back to dashboard",
    formTitle: "Submit an application",
    disclaimer: "Terms, interest rates and fees have not been configured. This application is not a credit offer, and no funds will be credited automatically.",
    amount: "Requested amount",
    duration: "Preferred term (months)",
    purpose: "Reason for the application",
    submit: "Submit application",
    submitting: "Submitting\u2026",
    history: "My applications",
    month: "months",
    loadError: "Applications could not be loaded.",
    submitError: "The application could not be saved. Please try again.",
    submitSuccess: "Application submitted.",
    status: { pending: "Pending", approved: "Application approved", rejected: "Application declined" },
  },
};

const localeTags: Record<LoanFormLocale, string> = {
  fr: "fr-FR",
  de: "de-DE",
  es: "es-ES",
  nl: "nl-NL",
  en: "en-GB",
};

function getSupportedLocale(value: string | null | undefined): LoanFormLocale | null {
  const normalized = value?.toLowerCase().split("-")[0];
  if (normalized === "fr" || normalized === "de" || normalized === "es" || normalized === "nl" || normalized === "en") {
    return normalized;
  }
  return null;
}

function formatMoney(amount: number, currency: string, locale: LoanFormLocale) {
  return new Intl.NumberFormat(localeTags[locale], { style: "currency", currency }).format(amount);
}

export default function LoanRequestForm({ locale }: { locale: LoanFormLocale }) {
  const pathname = usePathname();
  const [activeLocale, setActiveLocale] = useState<LoanFormLocale>(locale);

  useEffect(() => {
    const pathLocale = pathname === "/demande-pret"
      ? "fr"
      : getSupportedLocale(pathname.split("/")[1]);
    let savedLocale: LoanFormLocale | null = null;
    try {
      savedLocale = getSupportedLocale(window.localStorage.getItem("cbg_locale"));
    } catch {
      // Storage can be unavailable in private browsing modes.
    }
    const browserLocale = getSupportedLocale(navigator.language);
    const documentLocale = getSupportedLocale(document.documentElement.lang);
    const nextLocale = pathLocale ?? savedLocale ?? browserLocale ?? documentLocale ?? locale;
    setActiveLocale(nextLocale);
    if (pathLocale) {
      try {
        window.localStorage.setItem("cbg_locale", pathLocale);
      } catch {
        // The URL remains the source of truth when storage is unavailable.
      }
    }
  }, [locale, pathname]);

  const t = copy[activeLocale];
  const dashboardHref = activeLocale === "nl" || activeLocale === "en" ? "/FR/dashboard" : `/${activeLocale.toUpperCase()}/dashboard`;
  const [amount, setAmount] = useState("");
  const [durationMonths, setDurationMonths] = useState("");
  const [purpose, setPurpose] = useState("");
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [currency, setCurrency] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadLoans = async () => {
    const response = await fetch("/api/dashboard/loans");
    if (!response.ok) throw new Error(t.loadError);
    const data: LoanResponse = await response.json();
    setLoans(data.loans ?? []);
    if (data.currency) setCurrency(data.currency);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard/loans")
      .then(async (response) => {
        if (!response.ok) throw new Error(t.loadError);
        const data: LoanResponse = await response.json();
        if (active) {
          setLoans(data.loans ?? []);
          if (data.currency) setCurrency(data.currency);
        }
      })
      .catch(() => {
        if (active) setErrorMessage(t.loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [t.loadError]);

  const submitRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/dashboard/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, durationMonths, purpose }),
      });
      if (!response.ok) throw new Error(t.submitError);

      setAmount("");
      setDurationMonths("");
      setPurpose("");
      setSuccessMessage(t.submitSuccess);
      await loadLoans();
    } catch {
      setErrorMessage(t.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pret-page-container">
      <div className="carte-screen-header">
        <Link href={dashboardHref} className="btn-back-circle" aria-label={t.back}>
          <i className="fa-solid fa-chevron-left"></i>
        </Link>
        <h1 className="screen-title-center">{t.title}</h1>
        <div style={{ width: "38px" }}></div>
      </div>

      <section className="pret-form-card">
        <h2 className="pret-card-title">{t.formTitle}</h2>
        <p className="pret-card-sub">{t.disclaimer}</p>
        {errorMessage && <p role="alert">{errorMessage}</p>}
        {successMessage && <p role="status">{successMessage}</p>}

        <form onSubmit={submitRequest} className="pret-simulator-form">
          <label className="field-label" htmlFor="loan-amount">
            {t.amount}{currency ? ` (${currency})` : ""}
          </label>
          <input
            id="loan-amount"
            type="number"
            min="500"
            max="100000"
            step="0.01"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="step-input"
          />

          <label className="field-label" htmlFor="loan-duration">{t.duration}</label>
          <input
            id="loan-duration"
            type="number"
            min="3"
            max="120"
            step="1"
            required
            value={durationMonths}
            onChange={(event) => setDurationMonths(event.target.value)}
            className="step-input"
          />

          <label className="field-label" htmlFor="loan-purpose">{t.purpose}</label>
          <textarea
            id="loan-purpose"
            required
            maxLength={120}
            value={purpose}
            onChange={(event) => setPurpose(event.target.value)}
            className="step-input"
          />

          <button type="submit" disabled={submitting || !currency} className="btn-submit-loan">
            {submitting ? t.submitting : t.submit}
          </button>
        </form>
      </section>

      {!loading && loans.length > 0 && (
        <section className="loans-history-section">
          <h2 className="section-title">{t.history}</h2>
          <div className="loans-list-wrapper">
            {loans.map((loan) => (
              <article key={loan.id} className="loan-item-card">
                <div className="loan-item-top">
                  <div>
                    <strong className="loan-item-purpose">{loan.purpose}</strong>
                    <div className="loan-item-date">
                      {new Date(loan.createdAt).toLocaleDateString(localeTags[activeLocale])} \u00b7 {loan.durationMonths} {t.month}
                    </div>
                  </div>
                  <span className={`badge-loan-status ${loan.status}`}>
                    {t.status[loan.status]}
                  </span>
                </div>
                <div className="loan-item-grid">
                  <div>
                    <span className="loan-meta-key">{t.amount}</span>
                    <span className="loan-meta-val">{formatMoney(loan.amount, currency, activeLocale)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
