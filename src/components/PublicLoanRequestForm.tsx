"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export type PublicLoanLocale = "fr" | "de" | "es" | "en" | "nl";

interface LoanFormData {
  fullName: string;
  email: string;
  phone: string;
  salary: string;
  gender: "male" | "female" | "";
  repaymentPeriod: string;
  profession: string;
  loanAmount: string;
}

interface ValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  salary?: string;
  gender?: string;
  repaymentPeriod?: string;
  profession?: string;
  loanAmount?: string;
}

interface LoanFormTranslations {
  title: string;
  subtitle: string;
  fullName: string;
  email: string;
  phone: string;
  salary: string;
  gender: string;
  genderMale: string;
  genderFemale: string;
  repaymentPeriod: string;
  profession: string;
  professionOptions: string[];
  loanAmount: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
  disclaimer: string;
  validation: {
    required: string;
    email: string;
    minAmount: string;
    maxAmount: string;
    minSalary: string;
    minPeriod: string;
    maxPeriod: string;
  };
}

async function loadTranslations(locale: PublicLoanLocale): Promise<LoanFormTranslations> {
  try {
    const response = await fetch(`/locales/${locale}.json`);
    if (!response.ok) throw new Error("Failed to load translations");
    const data = await response.json();
    return data.loanForm as LoanFormTranslations;
  } catch {
    // Fallback to French if locale file fails
    const response = await fetch("/locales/fr.json");
    const data = await response.json();
    return data.loanForm as LoanFormTranslations;
  }
}

function getSupportedLocale(value: string | null | undefined): PublicLoanLocale | null {
  const normalized = value?.toLowerCase().split("-")[0];
  if (normalized && ["fr", "de", "es", "en", "nl"].includes(normalized)) {
    return normalized as PublicLoanLocale;
  }
  return null;
}

export default function PublicLoanRequestForm({ locale: initialLocale }: { locale?: PublicLoanLocale }) {
  const pathname = usePathname();
  const [activeLocale, setActiveLocale] = useState<PublicLoanLocale>("fr");
  const [translations, setTranslations] = useState<LoanFormTranslations | null>(null);
  const [loadingTranslations, setLoadingTranslations] = useState(true);

  const [formData, setFormData] = useState<LoanFormData>({
    fullName: "",
    email: "",
    phone: "",
    salary: "",
    gender: "",
    repaymentPeriod: "",
    profession: "",
    loanAmount: "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  // Determine locale from URL, localStorage, browser, or prop
  useEffect(() => {
    const pathLocale = pathname === "/demande-pret"
      ? "fr"
      : getSupportedLocale(pathname.split("/")[1]);
    let savedLocale: PublicLoanLocale | null = null;
    try {
      savedLocale = getSupportedLocale(window.localStorage.getItem("cbg_locale"));
    } catch {
      // Storage unavailable
    }
    const browserLocale = getSupportedLocale(navigator.language);
    const documentLocale = getSupportedLocale(document.documentElement.lang);
    const nextLocale = pathLocale ?? savedLocale ?? browserLocale ?? documentLocale ?? initialLocale ?? "fr";
    setActiveLocale(nextLocale);
    if (pathLocale) {
      try {
        window.localStorage.setItem("cbg_locale", pathLocale);
      } catch {
        // Ignore
      }
    }
  }, [initialLocale, pathname]);

  // Load translations when locale changes
  useEffect(() => {
    setLoadingTranslations(true);
    loadTranslations(activeLocale).then((t) => {
      setTranslations(t);
      setLoadingTranslations(false);
    });
  }, [activeLocale]);

  // Update document language
  useEffect(() => {
    document.documentElement.lang = activeLocale;
  }, [activeLocale]);

  const validateField = (name: keyof LoanFormData, value: string): string | undefined => {
    if (!translations) return undefined;

    switch (name) {
      case "fullName":
        if (!value.trim() || value.trim().length < 2) return translations.validation.required;
        break;
      case "email":
        if (!value.trim()) return translations.validation.required;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return translations.validation.email;
        break;
      case "phone":
        // Optional field
        break;
      case "salary":
        if (!value.trim()) return translations.validation.required;
        const salaryNum = Number(value);
        if (!Number.isFinite(salaryNum) || salaryNum < 0) return translations.validation.minSalary;
        break;
      case "gender":
        if (!value || (value !== "male" && value !== "female")) return translations.validation.required;
        break;
      case "repaymentPeriod":
        if (!value.trim()) return translations.validation.required;
        const periodNum = Number(value);
        if (!Number.isSafeInteger(periodNum) || periodNum < 1 || periodNum > 360) return translations.validation.minPeriod;
        break;
      case "profession":
        if (!value.trim()) return translations.validation.required;
        break;
      case "loanAmount":
        if (!value.trim()) return translations.validation.required;
        const amountNum = Number(value);
        if (!Number.isFinite(amountNum) || amountNum < 500 || amountNum > 100000) return translations.validation.minAmount;
        break;
    }
    return undefined;
  };

  const handleChange = (name: keyof LoanFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleBlur = (name: keyof LoanFormData) => {
    const error = validateField(name, formData[name]);
    if (error) {
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!translations) return;

    // Validate all fields
    const newErrors: ValidationErrors = {};
    (Object.keys(formData) as Array<keyof LoanFormData>).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setSubmitStatus("idle");
    setSubmitMessage("");

    try {
      const response = await fetch("/api/public/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim() || null,
          salary: Number(formData.salary),
          gender: formData.gender,
          repaymentPeriod: Number(formData.repaymentPeriod),
          profession: formData.profession.trim(),
          loanAmount: Number(formData.loanAmount),
          locale: activeLocale,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSubmitStatus("success");
        setSubmitMessage(data.message || translations.success);
        // Reset form
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          salary: "",
          gender: "",
          repaymentPeriod: "",
          profession: "",
          loanAmount: "",
        });
      } else {
        setSubmitStatus("error");
        setSubmitMessage(data.message || translations.error);
        if (data.field && data.message) {
          setErrors((prev) => ({ ...prev, [data.field]: data.message }));
        }
      }
    } catch {
      setSubmitStatus("error");
      setSubmitMessage(translations.error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingTranslations || !translations) {
    return (
      <div className="public-loan-form-container">
        <div className="form-loading">Chargement...</div>
      </div>
    );
  }

  const dashboardHref = activeLocale === "nl" || activeLocale === "en" ? "/FR/dashboard" : `/${activeLocale.toUpperCase()}/dashboard`;

  return (
    <div className="public-loan-form-container">
      <header className="form-header">
        <a href={dashboardHref} className="btn-back-circle" aria-label="Retour">
          <i className="fa-solid fa-chevron-left"></i>
        </a>
        <h1 className="form-title">{translations.title}</h1>
        <div style={{ width: "38px" }}></div>
      </header>

      <main className="form-main">
        <p className="form-subtitle">{translations.subtitle}</p>

        {submitStatus === "success" && (
          <div className="alert alert-success" role="status">
            <i className="fa-solid fa-circle-check"></i>
            <span>{submitMessage}</span>
          </div>
        )}

        {submitStatus === "error" && (
          <div className="alert alert-error" role="alert">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>{submitMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="loan-form" noValidate>
          <div className="form-grid">
            {/* Full Name */}
            <div className="form-field">
              <label htmlFor="fullName" className="field-label">
                {translations.fullName} <span className="required" aria-hidden="true">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                required
                autoComplete="name"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                onBlur={() => handleBlur("fullName")}
                className={`step-input ${errors.fullName ? "error" : ""}`}
                placeholder="Jean Dupont"
              />
              {errors.fullName && <span className="field-error" role="alert">{errors.fullName}</span>}
            </div>

            {/* Email */}
            <div className="form-field">
              <label htmlFor="email" className="field-label">
                {translations.email} <span className="required" aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                className={`step-input ${errors.email ? "error" : ""}`}
                placeholder="jean.dupont@email.com"
              />
              {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
            </div>

            {/* Phone */}
            <div className="form-field">
              <label htmlFor="phone" className="field-label">
                {translations.phone}
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="step-input"
                placeholder="+33 6 12 34 56 78"
              />
            </div>

            {/* Monthly Salary */}
            <div className="form-field">
              <label htmlFor="salary" className="field-label">
                {translations.salary} <span className="required" aria-hidden="true">*</span>
              </label>
              <div className="input-with-suffix">
                <input
                  id="salary"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formData.salary}
                  onChange={(e) => handleChange("salary", e.target.value)}
                  onBlur={() => handleBlur("salary")}
                  className={`step-input ${errors.salary ? "error" : ""}`}
                  placeholder="2500"
                />
                <span className="input-suffix">€</span>
              </div>
              {errors.salary && <span className="field-error" role="alert">{errors.salary}</span>}
            </div>

            {/* Gender */}
            <div className="form-field">
              <fieldset className="gender-field">
                <legend className="field-label">
                  {translations.gender} <span className="required" aria-hidden="true">*</span>
                </legend>
                <div className="radio-group" role="radiogroup" aria-label={translations.gender}>
                  <label className={`radio-option ${formData.gender === "male" ? "selected" : ""} ${errors.gender ? "error" : ""}`}>
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === "male"}
                      onChange={() => handleChange("gender", "male")}
                      className="radio-input"
                      required
                    />
                    <span className="radio-custom">
                      <span className="radio-inner"></span>
                    </span>
                    <span className="radio-label">{translations.genderMale}</span>
                  </label>
                  <label className={`radio-option ${formData.gender === "female" ? "selected" : ""} ${errors.gender ? "error" : ""}`}>
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === "female"}
                      onChange={() => handleChange("gender", "female")}
                      className="radio-input"
                      required
                    />
                    <span className="radio-custom">
                      <span className="radio-inner"></span>
                    </span>
                    <span className="radio-label">{translations.genderFemale}</span>
                  </label>
                </div>
                {errors.gender && <span className="field-error" role="alert">{errors.gender}</span>}
              </fieldset>
            </div>

            {/* Repayment Period */}
            <div className="form-field">
              <label htmlFor="repaymentPeriod" className="field-label">
                {translations.repaymentPeriod} <span className="required" aria-hidden="true">*</span>
              </label>
              <div className="input-with-suffix">
                <input
                  id="repaymentPeriod"
                  type="number"
                  min="1"
                  max="360"
                  step="1"
                  required
                  value={formData.repaymentPeriod}
                  onChange={(e) => handleChange("repaymentPeriod", e.target.value)}
                  onBlur={() => handleBlur("repaymentPeriod")}
                  className={`step-input ${errors.repaymentPeriod ? "error" : ""}`}
                  placeholder="24"
                />
                <span className="input-suffix">mois</span>
              </div>
              {errors.repaymentPeriod && <span className="field-error" role="alert">{errors.repaymentPeriod}</span>}
            </div>

            {/* Profession */}
            <div className="form-field">
              <label htmlFor="profession" className="field-label">
                {translations.profession} <span className="required" aria-hidden="true">*</span>
              </label>
              <select
                id="profession"
                required
                value={formData.profession}
                onChange={(e) => handleChange("profession", e.target.value)}
                onBlur={() => handleBlur("profession")}
                className={`step-select ${errors.profession ? "error" : ""}`}
              >
                <option value="">{translations.profession}</option>
                {translations.professionOptions.map((opt, idx) => (
                  <option key={idx} value={opt}>{opt}</option>
                ))}
              </select>
              {errors.profession && <span className="field-error" role="alert">{errors.profession}</span>}
            </div>

            {/* Loan Amount */}
            <div className="form-field">
              <label htmlFor="loanAmount" className="field-label">
                {translations.loanAmount} <span className="required" aria-hidden="true">*</span>
              </label>
              <div className="input-with-suffix">
                <input
                  id="loanAmount"
                  type="number"
                  min="500"
                  max="100000"
                  step="1"
                  required
                  value={formData.loanAmount}
                  onChange={(e) => handleChange("loanAmount", e.target.value)}
                  onBlur={() => handleBlur("loanAmount")}
                  className={`step-input ${errors.loanAmount ? "error" : ""}`}
                  placeholder="10000"
                />
                <span className="input-suffix">€</span>
              </div>
              {errors.loanAmount && <span className="field-error" role="alert">{errors.loanAmount}</span>}
            </div>
          </div>

          <p className="form-disclaimer">
            <i className="fa-solid fa-info-circle"></i>
            {translations.disclaimer}
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="btn-submit-loan"
          >
            {submitting ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>{translations.submitting}</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-paper-plane"></i>
                <span>{translations.submit}</span>
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}