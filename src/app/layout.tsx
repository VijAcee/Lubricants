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
  title: {
    default:
      "Kaushal Lubricants (Kaushal Associates) | Automotive & Industrial Lubricants — Makarpura GIDC, Vadodara",
    template: "%s | Kaushal Lubricants Vadodara",
  },
  description:
    "Established in the mid-1990s in Makarpura GIDC, Vadodara. Kaushal Lubricants (Kaushal Associates) is a wholesale and retail supplier of Castrol, Shell, Mobil, Servo, HP, MAK, Gulf, Veedol, and SKF automotive & industrial lubricants.",
  keywords: SEO_KEYWORDS,
};

const LOCAL_BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WholesaleStore",
  name: BUSINESS_INFO.name,
  alternateName: BUSINESS_INFO.alternateName,
  description:
    "Wholesale and retail supplier of genuine automotive and industrial lubricants in Makarpura GIDC, Vadodara, Gujarat, India since the mid-1990s.",
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "36/1 & 36/29, Abhishek Complex, GIDC Vadsar Road, Near Bank of Baroda, Makarpura GIDC",
    addressLocality: "Vadodara",
    addressRegion: "Gujarat",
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
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#09090B] text-zinc-100">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(LOCAL_BUSINESS_JSON_LD) }}
        />
        <StoreProvider>
          <Suspense fallback={<div className="h-24 border-b border-zinc-800 bg-[#09090B]" />}>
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
