import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sereno.example"),
  title: "Sereno — Urla'da bir ev",
  description:
    "Sereno: Urla'da bahçenin içine oturmuş, tek katta yaşayan bir taş ev. Salon, mutfak, ana süit ve havuz boyunca kesintisiz bir tur.",
  openGraph: {
    title: "Sereno — Urla'da bir ev",
    description: "Kaydırdıkça evin içinde gezindiğiniz bir tanıtım.",
    images: ["/video/poster.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
