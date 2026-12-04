"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

function getLocalizedPath(pathname: string, targetLocale: string): string {
  const localePrefixes = ["/FR", "/DE", "/ES", "/EN", "/NL"];
  let pathWithoutLocale = pathname;
  for (const prefix of localePrefixes) {
    if (pathname.startsWith(prefix)) {
      pathWithoutLocale = pathname.slice(prefix.length);
      break;
    }
  }
  if (!pathWithoutLocale || pathWithoutLocale === "/") {
    return `/${targetLocale}`;
  }
  if (!pathWithoutLocale.startsWith("/")) {
    pathWithoutLocale = "/" + pathWithoutLocale;
  }
  return `/${targetLocale}${pathWithoutLocale}`;
}

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  return (
    <header className="navbar-container">
      <nav className="navbar">
        {/* Brand / Logo */}
        <Link href="/EN" className="nav-brand">
          <span className="brand-name">CBG Bank</span>
        </Link>

        {/* Center navigation links (Desktop + Animated Mobile Drawer) */}
        <div className={`nav-links ${isOpen ? "open" : ""}`}>
          <Link href="/EN" className="nav-link" onClick={() => setIsOpen(false)}>
            Features
          </Link>
          <Link href="/EN" className="nav-link" onClick={() => setIsOpen(false)}>
            Commitments
          </Link>
          <Link href="/EN/aide" className="nav-link" onClick={() => setIsOpen(false)}>
            Help
          </Link>
          <Link href="/EN/demande-pret" className="nav-link" onClick={() => setIsOpen(false)}>
            Loan Request
          </Link>
          <Link href="/EN/download" className="nav-link mobile-only-download" onClick={() => setIsOpen(false)}>
            <i className="fa-solid fa-download"></i> Download App
          </Link>
          {/* Button visible only in open mobile menu */}
          <Link href="/EN/register" className="btn-primary mobile-only-cta" onClick={() => setIsOpen(false)}>
            Open Account
          </Link>
        </div>

        {/* Action buttons (Right) */}
        <div className="nav-actions">
          {/* Language Selector */}
          <div className="lang-selector">
            <button
              className="lang-btn"
              onClick={() => setShowLangMenu(!showLangMenu)}
              aria-label="Language"
              aria-expanded={showLangMenu}
              aria-haspopup="true"
            >
              <i className="fa-solid fa-globe"></i>
              <span className="lang-flag" aria-hidden="true">
                🇬🇧
              </span>
              <span className="lang-code">EN</span>
              <i className={`fa-solid fa-chevron-down ${showLangMenu ? "rotate" : ""}`}></i>
            </button>
            {showLangMenu && (
              <div className="lang-dropdown" role="menu">
                <button
                  className="lang-option"
                  onClick={() => (window.location.href = getLocalizedPath(pathname, "FR"))}
                  role="menuitem"
                  aria-selected={false}
                >
                  <span className="lang-flag" aria-hidden="true">🇫🇷</span>
                  <span className="lang-native-name">French</span>
                </button>
                <button
                  className="lang-option"
                  onClick={() => (window.location.href = getLocalizedPath(pathname, "DE"))}
                  role="menuitem"
                  aria-selected={false}
                >
                  <span className="lang-flag" aria-hidden="true">🇩🇪</span>
                  <span className="lang-native-name">German</span>
                </button>
                <button
                  className="lang-option"
                  onClick={() => (window.location.href = getLocalizedPath(pathname, "ES"))}
                  role="menuitem"
                  aria-selected={false}
                >
                  <span className="lang-flag" aria-hidden="true">🇪🇸</span>
                  <span className="lang-native-name">Spanish</span>
                </button>
                <button
                  className="lang-option active"
                  onClick={() => (window.location.href = getLocalizedPath(pathname, "EN"))}
                  role="menuitem"
                  aria-selected={true}
                >
                  <span className="lang-flag" aria-hidden="true">🇬🇧</span>
                  <span className="lang-native-name">English</span>
                  <i className="fa-solid fa-check"></i>
                </button>
                <button
                  className="lang-option"
                  onClick={() => (window.location.href = getLocalizedPath(pathname, "NL"))}
                  role="menuitem"
                  aria-selected={false}
                >
                  <span className="lang-flag" aria-hidden="true">🇳🇱</span>
                  <span className="lang-native-name">Dutch</span>
                </button>
              </div>
            )}
          </div>

          {/* Desktop primary CTA */}
          <Link href="/EN/register" className="btn-primary desktop-cta">
            Open Account
          </Link>

          {/* Mobile Hamburger Toggle */}
          <button
            className={`hamburger ${isOpen ? "active" : ""}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
          >
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
          </button>
        </div>
      </nav>
    </header>
  );
}