import type { Metadata } from "next";
import "./globals.css";
import "./layout.css";
import SiteFrame from "@/components/SiteFrame";
import { CartProvider } from "@/context/CartContext";
import PwaRegistrar from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "CBGBank - Your Online Bank and Financial Services",
  description: "Discover CBGBank's online banking services. Account management, payment solutions and personalized support.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CBGBank",
  },
};

export default function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <PwaRegistrar />
      <SiteFrame>{children}</SiteFrame>
    </CartProvider>
  );
}