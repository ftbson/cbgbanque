"use client";

import { useState } from "react";
import Link from "next/link";
import PwaInstallModal, { usePwa } from "@/components/PwaInstallModal";

export default function Footer() {
  const [showPwaModal, setShowPwaModal] = useState(false);
  const { triggerInstall } = usePwa();

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    const installed = await triggerInstall();
    if (!installed) {
      setShowPwaModal(true);
    }
  };

  return (
    <>
      <footer className="footer-section">
        <div className="footer-container">

          {/* Top Download Banner Card */}
          <div className="footer-banner">
            <div className="banner-left">
              <div className="banner-texts">
                <h4 className="banner-title">De CBG Bank App</h4>
                <p className="banner-subtitle">
                  Gratis · Installeert in 1 tik · Directe snelkoppeling op uw scherm
                </p>
              </div>
            </div>
            <button onClick={handleDownloadClick} className="btn-banner-download">
              <i className="fa-solid fa-download"></i> De App Downloaden
            </button>
          </div>

          {/* Middle Legal & Info Grid */}
          <div className="footer-main-grid">
            <div className="footer-col brand-info">
              <div className="footer-brand-header">
                <span className="footer-mini-logo">CBG</span>
                <span className="footer-brand-title">CBG Bank Finance SA</span>
              </div>
              <p className="footer-legal-text">
                Europees referentie bank- en financiële instelling.<br />
                Volledig vrijgemaakt kapitaal: 50.000.000 €<br />
                Zetel: Avenue Louise 542, 1050 Elsene, Brussel<br />
                BCE: 0789.456.123 - BTW: BE 0789.456.123 - LEI: 549300C23BQ2026B7<br />
                BIC / SWIFT: C23QBEBB
              </p>
            </div>

            <div className="footer-col contact-info">
              <h5 className="footer-subtitle-heading">Contact & Bemiddeling</h5>
              <p className="footer-legal-text">
                <strong>E-mail:</strong>{" "}
                <a href="mailto:klantenservice@cbgbank.com" className="footer-link-inline">
                  klantenservice@cbgbank.com
                </a>
                <br />
                <strong>Telefonische ondersteuning:</strong> +33 (0) 1 89 71 42 00 (Ma - Za: 8u - 20u)
                <br />
                <strong>Erkende bemiddelaar:</strong> Ombudsfin (
                <a
                  href="https://ombudsfin.be"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link-inline"
                >
                  ombudsfin.be
                </a>
                )
              </p>
            </div>
          </div>

          {/* Bottom Bar: Links & Copyright */}
          <div className="footer-bottom-bar">
            <div className="footer-legal-links">
              <Link href="/NL/aide">Hulp & FAQ</Link>
              <Link href="/NL/confidentialite">Privacy</Link>
              <Link href="/NL/mentions-legales">Juridische Kennisgevingen</Link>
              <Link href="/NL/cgu">Algemene Voorwaarden</Link>
              <Link href="/NL/rgpd">AVG</Link>
              <Link href="/NL/cookies">Cookies</Link>
            </div>
            <div className="footer-copyright">
              © {new Date().getFullYear()} CBG Bank Finance SA. Alle rechten voorbehouden.
            </div>
          </div>

          {/* Giant Animated Bank Name in Footer */}
          <div className="footer-giant-watermark" aria-hidden="true">
            <span className="giant-watermark-text">CBG BANK</span>
          </div>

        </div>
      </footer>

      <PwaInstallModal locale="fr" isOpen={showPwaModal} onClose={() => setShowPwaModal(false)} />
    </>
  );
}
