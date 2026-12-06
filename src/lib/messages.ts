import fr from "@/locales/fr.json";
import de from "@/locales/de.json";
import es from "@/locales/es.json";

export type Locale = "fr" | "de" | "es";

const messages = { fr, de, es } satisfies Record<Locale, typeof fr>;

export function getMessages(locale: Locale) {
  return messages[locale];
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && ["fr", "es", "de"].includes(value.toLowerCase());
}

export function getLocaleFromRequest(request: Request, fallback: Locale = "fr", bodyLocale?: unknown): Locale {
  if (isLocale(bodyLocale)) return bodyLocale.toLowerCase() as Locale;
  const headerLocale = request.headers.get("x-cbg-locale");
  if (isLocale(headerLocale)) return headerLocale.toLowerCase() as Locale;
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const segment = new URL(referer).pathname.split("/").filter(Boolean)[0];
      if (isLocale(segment)) return segment.toLowerCase() as Locale;
    } catch {
      // Ignore malformed Referer values and retain the account language.
    }
  }
  return fallback;
}

export function getTransferMessages(locale: Locale) {
  return {
    fr: {
      defaultHalt: "Une erreur est survenue. Veuillez contacter votre conseiller ou réessayer plus tard.",
      title: "Demande de virement enregistrée",
      pending: "Votre demande est en attente de validation. Aucun virement n'a encore été exécuté.",
      queued: "Votre demande est enregistrée et en attente de validation. Aucun virement n'a encore été exécuté.",
      insufficient: (amount: string) => `Solde disponible insuffisant (${amount} € disponible).`,
      otpMissing: "Le protocole de sécurité n'est pas encore configuré par votre gestionnaire.",
      otpWrong: "Code de sécurité incorrect. Vérifiez le code transmis par votre gestionnaire.",
      haltedTitle: "Interruption du virement bancaire",
      halted: (amount: string, recipient: string, code: string) => `Le virement de ${amount} € vers ${recipient} a été interrompu (code : ${code}).`,
      failedDescription: (recipient: string, percent: number) => `Virement vers ${recipient} (échec interbancaire ${percent} %)`,
      transferDescription: (recipient: string) => `Virement vers ${recipient}`,
      sepaDescription: "Virement bancaire SEPA",
      auth: "Authentification requise.",
      invalidOffset: "La pagination demandée est invalide.",
      blockedAccount: "Votre compte est temporairement bloqué pour des raisons de sécurité.",
      blockedTransfers: "Les virements sont temporairement suspendus sur votre compte. Veuillez contacter votre conseiller.",
      invalidRequest: "Les informations du virement sont invalides.",
      invalidRecipient: "Le bénéficiaire, ses coordonnées ou le motif sont invalides.",
      incomplete: "Veuillez vérifier les informations et le montant du virement.",
      invalidCodeRequest: "L'identifiant de la demande et le code sont requis.",
      notFound: "Demande de virement introuvable.",
      serverError: "Une erreur est survenue. Veuillez réessayer.",
    },
    es: {
      defaultHalt: "Se ha producido un error. Contacte con su gestor o inténtelo más tarde.",
      title: "Solicitud de transferencia registrada",
      pending: "Su solicitud está pendiente de validación. Todavía no se ha ejecutado ninguna transferencia.",
      queued: "Su solicitud está registrada y pendiente de validación. Todavía no se ha ejecutado ninguna transferencia.",
      insufficient: (amount: string) => `Saldo disponible insuficiente (${amount} € disponibles).`,
      otpMissing: "Su gestor todavía no ha configurado el protocolo de seguridad.",
      otpWrong: "Código de seguridad incorrecto. Compruebe el código recibido de su gestor.",
      haltedTitle: "Transferencia bancaria interrumpida",
      halted: (amount: string, recipient: string, code: string) => `La transferencia de ${amount} € a ${recipient} se ha interrumpido (código: ${code}).`,
      failedDescription: (recipient: string, percent: number) => `Transferencia a ${recipient} (fallo interbancario ${percent} %)`,
      transferDescription: (recipient: string) => `Transferencia a ${recipient}`,
      sepaDescription: "Transferencia bancaria SEPA",
      auth: "Se requiere iniciar sesión.",
      invalidOffset: "La paginación solicitada no es válida.",
      blockedAccount: "Su cuenta está bloqueada temporalmente por motivos de seguridad.",
      blockedTransfers: "Las transferencias están temporalmente suspendidas. Contacte con su gestor.",
      invalidRequest: "Los datos de la transferencia no son válidos.",
      invalidRecipient: "El beneficiario, sus datos o el concepto no son válidos.",
      incomplete: "Compruebe los datos y el importe de la transferencia.",
      invalidCodeRequest: "Se requieren el identificador de solicitud y el código.",
      notFound: "No se encuentra la solicitud de transferencia.",
      serverError: "Se ha producido un error. Inténtelo de nuevo.",
    },
    de: {
      defaultHalt: "Es ist ein Fehler aufgetreten. Bitte wenden Sie sich an Ihre Bankberatung oder versuchen Sie es später erneut.",
      title: "Überweisungsauftrag erfasst",
      pending: "Ihr Auftrag wartet auf die Freigabe. Es wurde noch keine Überweisung ausgeführt.",
      queued: "Ihr Auftrag wurde erfasst und wartet auf die Freigabe. Es wurde noch keine Überweisung ausgeführt.",
      insufficient: (amount: string) => `Nicht genügend verfügbares Guthaben (${amount} € verfügbar).`,
      otpMissing: "Das Sicherheitsverfahren wurde noch nicht von Ihrer Bankberatung eingerichtet.",
      otpWrong: "Falscher Sicherheitscode. Bitte prüfen Sie den von Ihrer Bankberatung übermittelten Code.",
      haltedTitle: "Banküberweisung unterbrochen",
      halted: (amount: string, recipient: string, code: string) => `Die Überweisung über ${amount} € an ${recipient} wurde unterbrochen (Code: ${code}).`,
      failedDescription: (recipient: string, percent: number) => `Überweisung an ${recipient} (Bankfehler ${percent} %)`,
      transferDescription: (recipient: string) => `Überweisung an ${recipient}`,
      sepaDescription: "SEPA-Banküberweisung",
      auth: "Anmeldung erforderlich.",
      invalidOffset: "Die angeforderte Seitennummer ist ungültig.",
      blockedAccount: "Ihr Konto ist aus Sicherheitsgründen vorübergehend gesperrt.",
      blockedTransfers: "Überweisungen sind für Ihr Konto vorübergehend gesperrt. Bitte wenden Sie sich an Ihre Bankberatung.",
      invalidRequest: "Die Angaben zur Überweisung sind ungültig.",
      invalidRecipient: "Empfänger, Kontodaten oder Verwendungszweck sind ungültig.",
      incomplete: "Bitte prüfen Sie die Überweisungsangaben und den Betrag.",
      invalidCodeRequest: "Auftragsnummer und Bestätigungscode sind erforderlich.",
      notFound: "Überweisungsauftrag nicht gefunden.",
      serverError: "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
    },
  }[locale];
}

export function localizeTransferDescription(
  description: string,
  status: string,
  messages: ReturnType<typeof getTransferMessages>,
) {
  const prefix = "Virement vers ";
  if (!description.startsWith(prefix)) return description;
  const detail = description.slice(prefix.length);
  const recipient = detail.replace(/\s+\([^)]*\)\s*$/, "").trim();
  if (!recipient) return description;
  if (status === "failed") {
    const percent = Number(/(\d+)\s*%/.exec(detail)?.[1] ?? 75);
    return messages.failedDescription(recipient, percent);
  }
  return messages.transferDescription(recipient);
}
