// src/lib/mail.ts
import nodemailer from "nodemailer";

const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
const smtpPassword = process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD;
const senderAddress = process.env.EMAIL_FROM?.trim() || smtpUser?.trim();

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort === 587,
      tls: { minVersion: "TLSv1.2" },
      auth: smtpUser && smtpPassword ? { user: smtpUser, pass: smtpPassword } : undefined,
    })
  : nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
    });

function getMailFrom() {
  if (!senderAddress) throw new Error("Configure EMAIL_FROM or SMTP_USER before sending email.");
  return senderAddress.includes("<") ? senderAddress : '"CBGBanque" <' + senderAddress + '>';
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export async function sendOtpEmail(toEmail: string, otpCode: string) {
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: "Vérification de votre adresse e-mail - CBGBanque",
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #3b82f6;">Bienvenue chez CBGBanque</h2>
          <p>Voici votre code de vérification à 6 chiffres pour continuer votre inscription :</p>
          <div style="background: rgba(59, 130, 246, 0.15); border: 1px solid #3b82f6; font-size: 2rem; font-weight: bold; text-align: center; padding: 1rem; border-radius: 8px; letter-spacing: 5px; color: #60a5fa; margin: 1.5rem 0;">
            ${otpCode}
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">Ce code est valable pendant 30 minutes. Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet e-mail.</p>
        </div>
      `,
    text: `Votre code de vérification CBGBanque est ${otpCode}. Il est valable 30 minutes.`,
  });
}

export async function sendTransferOtpEmail(
  toEmail: string,
  firstName: string,
  otpCode: string,
  amount: string,
  recipientName: string,
  locale: "fr" | "es" | "de",
) {
  const copy = {
    fr: {
      subject: "Code de validation de votre virement - CBGBanque",
      heading: "Validation requise",
      intro: "Votre gestionnaire a configuré une validation pour votre demande de virement.",
      amount: "Montant",
      recipient: "Bénéficiaire",
      code: "Code de validation",
      warning: "Ne communiquez ce code qu'à votre gestionnaire. Il est valable pour cette demande de virement.",
    },
    es: {
      subject: "Código de validación de su transferencia - CBGBanque",
      heading: "Validación requerida",
      intro: "Su gestor ha configurado una validación para su solicitud de transferencia.",
      amount: "Importe",
      recipient: "Beneficiario",
      code: "Código de validación",
      warning: "Solo comparta este código con su gestor. Es válido para esta solicitud.",
    },
    de: {
      subject: "Validierungscode für Ihre Überweisung - CBGBanque",
      heading: "Validierung erforderlich",
      intro: "Ihr Berater hat eine Validierung für Ihren Überweisungsauftrag eingerichtet.",
      amount: "Betrag",
      recipient: "Empfänger",
      code: "Validierungscode",
      warning: "Geben Sie diesen Code nur Ihrem Berater bekannt. Er gilt für diesen Überweisungsauftrag.",
    },
  }[locale];

  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: copy.subject,
    html: `
      <div style="font-family:Arial,sans-serif;background:#03050a;color:#fff;padding:2rem;border-radius:12px">
        <h2 style="color:#60a5fa">${copy.heading}</h2>
        <p>Bonjour ${escapeHtml(firstName)},</p>
        <p>${copy.intro}</p>
        <p><strong>${copy.amount} :</strong> ${escapeHtml(amount)}</p>
        <p><strong>${copy.recipient} :</strong> ${escapeHtml(recipientName)}</p>
        <p>${copy.code} :</p>
        <div style="font-size:2rem;font-weight:800;text-align:center;letter-spacing:8px;padding:1rem;background:rgba(59,130,246,.15);border:1px solid #3b82f6;border-radius:8px">${escapeHtml(otpCode)}</div>
        <p style="color:#94a3b8;font-size:.85rem">${copy.warning}</p>
      </div>
    `,
    text: `${copy.heading}\n${copy.amount}: ${amount}\n${copy.recipient}: ${recipientName}\n${copy.code}: ${otpCode}\n${copy.warning}`,
  });
}

export async function sendApprovalEmail(toEmail: string, firstName: string) {
  const safeFirstName = escapeHtml(firstName);
  const loginUrl = new URL(
    "/login",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (loginUrl.protocol !== "http:" && loginUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeLoginUrl = escapeHtml(loginUrl.toString());
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: "Compte validé ! Bienvenue sur CBGBanque",
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #22c55e;">Félicitations ${safeFirstName} !</h2>
          <p>Votre compte CBGBanque a été examiné et validé avec succès par notre équipe de conformité.</p>
          <p>Vous pouvez dès à présent vous connecter à votre espace sécurisé pour gérer vos comptes et votre épargne.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeLoginUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Accéder à mon Dashboard</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">Merci de faire confiance à CBGBanque.</p>
        </div>
      `,
    text: `Félicitations ${firstName} ! Votre compte CBGBanque a été validé. Connectez-vous sur ${loginUrl.toString()}.`,
  });
}

export async function sendAccountCreditedEmail(
  toEmail: string,
  firstName: string,
  amount: string,
  currency: string,
  description: string,
) {
  const safeFirstName = escapeHtml(firstName);
  const safeAmount = escapeHtml(amount);
  const safeCurrency = escapeHtml(currency);
  const safeDescription = escapeHtml(description);
  const loginUrl = new URL(
    "/dashboard",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (loginUrl.protocol !== "http:" && loginUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeLoginUrl = escapeHtml(loginUrl.toString());
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: `Votre compte a été crédité de ${safeAmount} ${safeCurrency}`,
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #10b981;">Bonjour ${safeFirstName},</h2>
          <p>Votre compte CBGBanque vient d'être crédité par notre équipe.</p>
          <div style="background: rgba(16, 185, 129, 0.15); border: 1px solid #10b981; border-radius: 8px; padding: 1.5rem; margin: 1.5rem 0; text-align: center;">
            <div style="font-size: 2rem; font-weight: bold; color: #6ee7b7;">${safeAmount} ${safeCurrency}</div>
            <div style="color: #94a3b8; font-size: 0.9rem; margin-top: 0.5rem;">Montant crédité</div>
          </div>
          <p><strong>Motif :</strong> ${safeDescription}</p>
          <p>Les fonds sont désormais disponibles sur votre compte.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeLoginUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Voir mon compte</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">Merci de faire confiance à CBGBanque.</p>
        </div>
      `,
    text: `Bonjour ${firstName}, votre compte a été crédité de ${amount} ${currency}. Motif : ${description}. Consultez votre compte sur ${loginUrl.toString()}.`,
  });
}

export async function sendTransferBlockedEmail(
  toEmail: string,
  firstName: string,
  amount: string,
  currency: string,
  recipientName: string,
  reason: string,
) {
  const safeFirstName = escapeHtml(firstName);
  const safeAmount = escapeHtml(amount);
  const safeCurrency = escapeHtml(currency);
  const safeRecipient = escapeHtml(recipientName);
  const safeReason = escapeHtml(reason);
  const loginUrl = new URL(
    "/dashboard",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (loginUrl.protocol !== "http:" && loginUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeLoginUrl = escapeHtml(loginUrl.toString());
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: `Virement bloqué - ${safeAmount} ${safeCurrency} vers ${safeRecipient}`,
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #ef4444;">Bonjour ${safeFirstName},</h2>
          <p>Nous vous informons que votre virement a été bloqué par notre service de sécurité.</p>
          <div style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; border-radius: 8px; padding: 1.5rem; margin: 1.5rem 0;">
            <div style="color: #fca5a5; font-weight: bold;">Virement bloqué</div>
            <div style="margin-top: 0.5rem;"><strong>Montant :</strong> ${safeAmount} ${safeCurrency}</div>
            <div><strong>Bénéficiaire :</strong> ${safeRecipient}</div>
            <div><strong>Motif :</strong> ${safeReason}</div>
          </div>
          <p>Pour plus d'informations, veuillez contacter votre conseiller bancaire.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeLoginUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Contacter le support</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">CBGBanque - Service Sécurité</p>
        </div>
      `,
    text: `Bonjour ${firstName}, votre virement de ${amount} ${currency} vers ${recipientName} a été bloqué. Motif : ${reason}. Contactez le support sur ${loginUrl.toString()}.`,
  });
}

export async function sendAccountBlockedEmail(
  toEmail: string,
  firstName: string,
  reason: string,
) {
  const safeFirstName = escapeHtml(firstName);
  const safeReason = escapeHtml(reason);
  const loginUrl = new URL(
    "/login",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (loginUrl.protocol !== "http:" && loginUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeLoginUrl = escapeHtml(loginUrl.toString());
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: "Votre compte CBGBanque a été bloqué",
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #ef4444;">Bonjour ${safeFirstName},</h2>
          <p>Nous vous informons que votre compte CBGBanque a été bloqué par notre équipe de sécurité.</p>
          <div style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; border-radius: 8px; padding: 1.5rem; margin: 1.5rem 0;">
            <div style="color: #fca5a5; font-weight: bold;">Compte bloqué</div>
            <div style="margin-top: 0.5rem;"><strong>Motif :</strong> ${safeReason}</div>
          </div>
          <p>Vous ne pourrez plus accéder à votre espace client ni effectuer d'opérations tant que le blocage est en vigueur.</p>
          <p>Pour plus d'informations ou pour contester cette décision, veuillez contacter notre service client.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeLoginUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Contacter le support</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">CBGBanque - Service Sécurité</p>
        </div>
      `,
    text: `Bonjour ${firstName}, votre compte a été bloqué. Motif : ${reason}. Contactez le support sur ${loginUrl.toString()}.`,
  });
}

export async function sendTransferAccessRestoredEmail(
  toEmail: string,
  firstName: string,
) {
  const safeFirstName = escapeHtml(firstName);
  const dashboardUrl = new URL(
    "/dashboard",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (dashboardUrl.protocol !== "http:" && dashboardUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeDashboardUrl = escapeHtml(dashboardUrl.toString());

  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: "Les virements sont de nouveau autorisés sur votre compte",
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #22c55e;">Bonjour ${safeFirstName},</h2>
          <p>La restriction temporaire sur les virements de votre compte a été levée. Vous pouvez consulter votre espace client pour vérifier le statut de vos opérations.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeDashboardUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Accéder à mon Dashboard</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">CBGBanque - Service client</p>
        </div>
      `,
    text: `Bonjour ${firstName}, la restriction temporaire sur les virements de votre compte a été levée. Consultez votre espace client : ${dashboardUrl.toString()}.`,
  });
}

export async function sendAccountStatusEmail(
  toEmail: string,
  firstName: string,
  status: "approved" | "rejected",
  reason?: string,
) {
  const safeFirstName = escapeHtml(firstName);
  const safeReason = reason ? escapeHtml(reason) : "";
  const loginUrl = new URL(
    "/login",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (loginUrl.protocol !== "http:" && loginUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeLoginUrl = escapeHtml(loginUrl.toString());

  const isApproved = status === "approved";
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: isApproved
      ? "Votre compte a été approuvé"
      : "Votre compte a été rejeté",
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: ${isApproved ? "#22c55e" : "#ef4444"};">
            ${isApproved ? "Félicitations" : "Information importante"} ${safeFirstName}
          </h2>
          <p>Votre compte CBGBanque a été <strong>${isApproved ? "approuvé" : "rejeté"}</strong> par notre équipe.</p>
          ${
            safeReason
              ? `
          <div style="background: rgba(59, 130, 246, 0.15); border: 1px solid #3b82f6; border-radius: 8px; padding: 1rem; margin: 1.5rem 0;">
            <strong>Motif :</strong> ${safeReason}
          </div>
          `
              : ""
          }
          ${
            isApproved
              ? `
          <p>Vous pouvez dès à présent vous connecter à votre espace sécurisé.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeLoginUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Accéder à mon Dashboard</a>
          </div>
          `
              : `
          <p>Pour plus d'informations, veuillez contacter notre service client.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeLoginUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Contacter le support</a>
          </div>
          `
          }
          <p style="color: #94a3b8; font-size: 0.85rem;">Merci de faire confiance à CBGBanque.</p>
        </div>
      `,
    text: `${isApproved ? "Félicitations" : "Information"} ${firstName}, votre compte a été ${isApproved ? "approuvé" : "rejeté"}. ${reason ? "Motif : " + reason : ""} ${loginUrl.toString()}.`,
  });
}

export async function sendTransferInitiatedAdminEmail(
  adminEmail: string,
  userFirstName: string,
  userLastName: string,
  userEmail: string,
  amount: string,
  currency: string,
  recipientName: string,
  iban: string,
) {
  const safeFirstName = escapeHtml(userFirstName);
  const safeLastName = escapeHtml(userLastName);
  const safeUserEmail = escapeHtml(userEmail);
  const safeAmount = escapeHtml(amount);
  const safeCurrency = escapeHtml(currency);
  const safeRecipient = escapeHtml(recipientName);
  const safeIban = escapeHtml(iban);
  const adminUrl = new URL(
    "/admin",
    process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app/FR",
  );
  if (adminUrl.protocol !== "http:" && adminUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_APP_URL must use HTTP or HTTPS.");
  }
  const safeAdminUrl = escapeHtml(adminUrl.toString());

  await transporter.sendMail({
    from: getMailFrom(),
    to: adminEmail,
    subject: `🔔 Nouveau virement initié - ${safeAmount} ${safeCurrency} vers ${safeRecipient}`,
    html: `
        <div style="font-family: Arial, sans-serif; background-color: #03050a; color: #ffffff; padding: 2rem; border-radius: 12px;">
          <h2 style="color: #f59e0b;">⚠️ Alerte : Nouveau virement initié</h2>
          <p>Un client vient de soumettre une demande de virement. Elle est en attente de validation administrative et aucun virement n'a encore été exécuté.</p>
          <div style="background: rgba(245, 158, 11, 0.15); border: 1px solid #f59e0b; border-radius: 8px; padding: 1.5rem; margin: 1.5rem 0;">
            <div style="color: #fbbf24; font-weight: bold;">Détails du virement</div>
            <div style="margin-top: 0.75rem;"><strong>Client :</strong> ${safeFirstName} ${safeLastName} (${safeUserEmail})</div>
            <div><strong>Montant :</strong> ${safeAmount} ${safeCurrency}</div>
            <div><strong>Bénéficiaire :</strong> ${safeRecipient}</div>
            <div><strong>IBAN :</strong> ${safeIban}</div>
            <div style="margin-top: 0.5rem; color: #94a3b8; font-size: 0.85rem;">Statut : en attente de validation. Aucun virement n'a encore été exécuté.</div>
          </div>
          <p>Connectez-vous à l'espace admin pour voir le code OTP et gérer ce virement.</p>
          <div style="text-align: center; margin: 2rem 0;">
            <a href="${safeAdminUrl}" style="background-color: #3b82f6; color: #ffffff; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: bold;">Accéder à l'espace Admin</a>
          </div>
          <p style="color: #94a3b8; font-size: 0.85rem;">CBGBanque - Supervision Virements</p>
        </div>
      `,
    text: `ALERTE : Demande de virement soumise par ${userFirstName} ${userLastName} (${userEmail}). Montant : ${amount} ${currency} vers ${recipientName} (IBAN: ${iban}). Statut : en attente de validation; aucun virement n'a encore été exécuté. Consultez l'admin sur ${adminUrl.toString()}.`,
  });
}

export async function sendTransferRequestEmail(
  toEmail: string,
  firstName: string,
  amount: string,
  currency: string,
  recipientName: string,
  locale: "fr" | "es" | "de",
) {
  const copy = {
    fr: {
      subject: "Votre demande de virement est enregistrée",
      greeting: "Bonjour",
      intro: "Nous avons bien reçu votre demande de virement. Elle est en attente de validation et aucun transfert n’a encore été exécuté.",
      amount: "Montant",
      recipient: "Bénéficiaire",
      outro: "Vous pouvez suivre votre demande depuis votre espace client.",
      button: "Ouvrir mon espace",
    },
    es: {
      subject: "Su solicitud de transferencia está registrada",
      greeting: "Hola",
      intro: "Hemos recibido su solicitud de transferencia. Está pendiente de validación y todavía no se ha ejecutado ningún envío.",
      amount: "Importe",
      recipient: "Beneficiario",
      outro: "Puede consultar su solicitud desde su área de cliente.",
      button: "Abrir mi cuenta",
    },
    de: {
      subject: "Ihr Überweisungsauftrag wurde erfasst",
      greeting: "Guten Tag",
      intro: "Wir haben Ihren Überweisungsauftrag erhalten. Er wartet auf die Prüfung; es wurde noch keine Überweisung ausgeführt.",
      amount: "Betrag",
      recipient: "Empfänger",
      outro: "Sie können den Auftrag in Ihrem Kundenbereich verfolgen.",
      button: "Kundenbereich öffnen",
    },
  }[locale];
  const safeName = escapeHtml(firstName);
  const safeAmount = escapeHtml(amount);
  const safeCurrency = escapeHtml(currency);
  const safeRecipient = escapeHtml(recipientName);
  const dashboardUrl = new URL(`/${locale.toUpperCase()}/dashboard/envoyer`, process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app");
  const safeUrl = escapeHtml(dashboardUrl.toString());

  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: copy.subject,
    html: `<div style="font-family:Arial,sans-serif;background:#03050a;color:#fff;padding:2rem;border-radius:12px"><h2>${copy.greeting} ${safeName},</h2><p>${copy.intro}</p><div style="background:#111827;padding:1.25rem;border-radius:8px"><p><strong>${copy.amount} :</strong> ${safeAmount} ${safeCurrency}</p><p><strong>${copy.recipient} :</strong> ${safeRecipient}</p></div><p>${copy.outro}</p><p><a href="${safeUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:.75rem 1rem;border-radius:8px;text-decoration:none">${copy.button}</a></p></div>`,
    text: `${copy.greeting} ${firstName}, ${copy.intro} ${copy.amount}: ${amount} ${currency}. ${copy.recipient}: ${recipientName}. ${copy.outro} ${dashboardUrl.toString()}`,
  });
}

export async function sendTransferResultEmail(
  toEmail: string,
  firstName: string,
  amount: string,
  currency: string,
  recipientName: string,
  errorCode: string,
  locale: "fr" | "es" | "de",
) {
  const copy = {
    fr: { subject: "Mise à jour de votre virement", heading: "Bonjour", intro: "Votre demande de virement a été interrompue lors du contrôle de routage bancaire. Le montant réservé a été libéré.", amount: "Montant", recipient: "Bénéficiaire", reference: "Référence" },
    es: { subject: "Actualización de su transferencia", heading: "Hola", intro: "Su solicitud de transferencia se ha interrumpido durante la comprobación bancaria. El importe reservado se ha liberado.", amount: "Importe", recipient: "Beneficiario", reference: "Referencia" },
    de: { subject: "Aktualisierung zu Ihrer Überweisung", heading: "Guten Tag", intro: "Ihr Überweisungsauftrag wurde bei der Bankprüfung unterbrochen. Der reservierte Betrag wurde wieder freigegeben.", amount: "Betrag", recipient: "Empfänger", reference: "Referenz" },
  }[locale];
  const safeName = escapeHtml(firstName);
  const safeAmount = escapeHtml(amount);
  const safeCurrency = escapeHtml(currency);
  const safeRecipient = escapeHtml(recipientName);
  const safeCode = escapeHtml(errorCode);
  const dashboardUrl = new URL(`/${locale.toUpperCase()}/dashboard/envoyer`, process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app");
  const safeUrl = escapeHtml(dashboardUrl.toString());
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: copy.subject,
    html: `<div style="font-family:Arial,sans-serif;background:#03050a;color:#fff;padding:2rem;border-radius:12px"><h2>${copy.heading} ${safeName},</h2><p>${copy.intro}</p><div style="background:#111827;padding:1.25rem;border-radius:8px"><p><strong>${copy.amount} :</strong> ${safeAmount} ${safeCurrency}</p><p><strong>${copy.recipient} :</strong> ${safeRecipient}</p><p><strong>${copy.reference} :</strong> ${safeCode}</p></div><p><a href="${safeUrl}" style="color:#93c5fd">${safeUrl}</a></p></div>`,
    text: `${copy.heading} ${firstName}, ${copy.intro} ${copy.amount}: ${amount} ${currency}. ${copy.recipient}: ${recipientName}. ${copy.reference}: ${errorCode}. ${dashboardUrl.toString()}`,
  });
}

export async function sendAdminPublicLoanNotification(request: {
  fullName: string;
  email: string;
  phone: string | null;
  salary: number;
  gender: "male" | "female";
  profession: string;
  loanAmount: number;
  repaymentPeriod: number;
  locale: "fr" | "de" | "es";
}) {
  const recipient =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    process.env.GMAIL_USER?.trim();
  if (!recipient) throw new Error("Configure ADMIN_NOTIFICATION_EMAIL or SMTP_USER.");

  const safeName = escapeHtml(request.fullName);
  const safeEmail = escapeHtml(request.email);
  const safePhone = escapeHtml(request.phone || "Non renseigné");
  const safeProfession = escapeHtml(request.profession);
  const safeAmount = escapeHtml(new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(request.loanAmount));
  const adminUrl = new URL("/FR/admin", process.env.NEXT_PUBLIC_APP_URL ?? "https://cbgbanque.vercel.app");
  const safeAdminUrl = escapeHtml(adminUrl.toString());

  await transporter.sendMail({
    from: getMailFrom(),
    to: recipient,
    subject: "Nouvelle demande de prêt — " + request.fullName,
    html: [
      '<div style="font-family:Arial,sans-serif;background:#03050a;color:#fff;padding:2rem;border-radius:12px">',
      "<h2>Nouvelle demande de prêt reçue</h2>",
      "<p>Une demande publique attend son traitement dans l’espace admin.</p>",
      "<p><strong>Nom :</strong> " + safeName + "</p>",
      "<p><strong>E-mail :</strong> " + safeEmail + "</p>",
      "<p><strong>Téléphone :</strong> " + safePhone + "</p>",
      "<p><strong>Montant :</strong> " + safeAmount + "</p>",
      "<p><strong>Durée :</strong> " + request.repaymentPeriod + " mois</p>",
      "<p><strong>Profession :</strong> " + safeProfession + "</p>",
      '<p><a href="' + safeAdminUrl + '">Ouvrir les demandes dans l’administration</a></p>',
      "</div>",
    ].join(""),
    text: [
      "Nouvelle demande de prêt reçue.",
      "Nom : " + request.fullName,
      "E-mail : " + request.email,
      "Téléphone : " + (request.phone || "Non renseigné"),
      "Montant : " + safeAmount,
      "Durée : " + request.repaymentPeriod + " mois",
      "Profession : " + request.profession,
      "Admin : " + adminUrl.toString(),
    ].join("\n"),
  });
}
export async function sendPublicLoanRequestEmail(
  toEmail: string,
  fullName: string,
  amount: string,
  durationMonths: number,
  locale: "fr" | "es" | "de",
) {
  const copy = {
    fr: { subject: "Votre demande de prêt a bien été reçue", greeting: "Bonjour", intro: "Nous avons bien reçu votre demande de prêt. Notre équipe étudiera votre dossier et vous contactera. Cette demande ne vaut pas offre de crédit et aucun versement automatique ne sera effectué.", amount: "Montant demandé", duration: "Durée" },
    es: { subject: "Hemos recibido su solicitud de préstamo", greeting: "Hola", intro: "Hemos recibido su solicitud. Nuestro equipo revisará su expediente y se pondrá en contacto con usted. Esta solicitud no constituye una oferta de crédito ni implica un desembolso automático.", amount: "Importe solicitado", duration: "Plazo" },
    de: { subject: "Ihr Kreditantrag ist eingegangen", greeting: "Guten Tag", intro: "Wir haben Ihren Antrag erhalten. Unser Team prüft Ihre Unterlagen und meldet sich bei Ihnen. Dieser Antrag ist kein Kreditangebot und führt zu keiner automatischen Auszahlung.", amount: "Beantragter Betrag", duration: "Laufzeit" },
  }[locale];
  const safeName = escapeHtml(fullName);
  const safeAmount = escapeHtml(amount);
  await transporter.sendMail({
    from: getMailFrom(),
    to: toEmail,
    subject: copy.subject,
    html: `<div style="font-family:Arial,sans-serif;background:#03050a;color:#fff;padding:2rem;border-radius:12px"><h2>${copy.greeting} ${safeName},</h2><p>${copy.intro}</p><p><strong>${copy.amount} :</strong> ${safeAmount} €</p><p><strong>${copy.duration} :</strong> ${durationMonths} mois</p></div>`,
    text: `${copy.greeting} ${fullName}, ${copy.intro} ${copy.amount}: ${amount} €. ${copy.duration}: ${durationMonths}`,
  });
}
