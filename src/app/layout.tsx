import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import { BUSINESS_INFO, SEO_KEYWORDS } from "@/lib/business-data";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kaushallubricants.in"),
  title: {
    default:
      "Kaushal Associates (Kaushal Lubricants) | Authorised Multi-Brand Lubricant Distributor — Makarpura GIDC, Vadodara",
    template: "%s | Kaushal Associates Vadodara",
  },
  description:
    "Authorised Dealer of industrial and automotive lubricants in G.I.D.C. Makarpura, Vadodara, Gujarat. Supplying genuine SERVO, Castrol, HP Lubricants, Shell, MAK Lubricants, Veedol, Mobil, Gulf, and SKF.",
  keywords: SEO_KEYWORDS,
};

const LOCAL_BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WholesaleStore",
  name: BUSINESS_INFO.alternateName,
  alternateName: BUSINESS_INFO.name,
  telephone: ["+91-93740-08322", "+91-98253-72103"],
  email: BUSINESS_INFO.email,
  description:
    "Authorised multi-brand dealer of genuine automotive and industrial lubricants in G.I.D.C. Makarpura, Vadodara, Gujarat since the mid-1990s.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "36/29, Abhishek Complex, B/s. BOB, G.I.D.C. Vadsar Main Road, Makarpura",
    addressLocality: "Vadodara",
    addressRegion: "Gujarat",
    postalCode: "390010",
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#1A1A1A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(LOCAL_BUSINESS_JSON_LD) }}
        />
        <StoreProvider>
          <Suspense fallback={<div className="h-24 border-b border-[#E5E7EB] bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppWidget />
        </StoreProvider>
      </body>
    </html>
  );
}
