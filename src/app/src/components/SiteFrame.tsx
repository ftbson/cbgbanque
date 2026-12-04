"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import NavbarFR from "@/app/FR/components/Navbar";
import NavbarDE from "@/app/DE/components/Navbar";
import NavbarES from "@/app/ES/components/Navbar";
import FooterFR from "@/app/FR/components/Footer";
import FooterDE from "@/app/DE/components/Footer";
import FooterES from "@/app/ES/components/Footer";
import CookieBanner from "@/components/CookieBanner";

interface SiteFrameProps {
  children: React.ReactNode;
}

type SiteLocale = "fr" | "de" | "es" | "nl" | "en";

function getLocaleFromPath(pathname: string): SiteLocale {
  const firstSegment = pathname.split("/")[1]?.toLowerCase();
  if (firstSegment === "de" || firstSegment === "es" || firstSegment === "nl" || firstSegment === "en") {
    return firstSegment;
  }
  return "fr";
}
function getLocaleForDocument(locale: SiteLocale): string {
  return locale;
}

// Dynamically import locale-specific Navbar and Footer
function getNavbar(locale: SiteLocale) {
  if (locale === "de") return NavbarDE;
  if (locale === "es") return NavbarES;
  return NavbarFR;
}

function getFooter(locale: SiteLocale) {
  if (locale === "de") return FooterDE;
  if (locale === "es") return FooterES;
  return FooterFR;
}

export default function SiteFrame({ children }: SiteFrameProps) {
  const pathname = usePathname();
  const locale = getLocaleFromPath(pathname);
  const cookieLocale = locale === "de" || locale === "es" ? locale : "fr";

  // Masquer sur les pages d'authentification et sur TOUTES les pages du dashboard
  const isAuthPage = [
    "/FR/login",
    "/FR/register",
    "/FR/admin",
    "/DE/login",
    "/DE/register",
    "/DE/admin",
    "/ES/login",
    "/ES/register",
    "/ES/admin",
  ].includes(pathname);
  const isDashboardPage =
    pathname.startsWith("/FR/dashboard") ||
    pathname.startsWith("/DE/dashboard") ||
    pathname.startsWith("/ES/dashboard") ||
    pathname.startsWith("/NL/dashboard") ||
    pathname.startsWith("/EN/dashboard");

  const hideSiteNavFooter = isAuthPage || isDashboardPage;

  // Update HTML lang attribute on locale change
  useEffect(() => {
    document.documentElement.lang = getLocaleForDocument(locale);
    const hasLocalePrefix = /^\/(fr|de|es|nl|en)(\/|$)/i.test(pathname);
    if (hasLocalePrefix) {
      try {
        window.localStorage.setItem("cbg_locale", locale);
      } catch {
        // The localized URL remains usable when storage is unavailable.
      }
    }
  }, [locale, pathname]);

  const Navbar = getNavbar(locale);
  const Footer = getFooter(locale);

  return (
    <div className="site-frame">
      {!hideSiteNavFooter && <Navbar />}
      <main className="main-content">{children}</main>
      {!hideSiteNavFooter && <Footer />}
      <CookieBanner locale={cookieLocale} />
    </div>
  );
}
