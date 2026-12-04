import type { Metadata } from "next";
import "./globals.css";
import "./layout.css";
import SiteFrame from "@/components/SiteFrame";
import { CartProvider } from "@/context/CartContext";
import PwaRegistrar from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "CBGBank - Uw Online Bank en Financiële Diensten",
  description: "Ontdek de online bankdiensten van CBGBank. Rekeningbeheer, betaaloplossingen en op maat gemaakte begeleiding.",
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