import "./globals.css";

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { Footer } from "@/components/layout/Footer";
import { MobileDock } from "@/components/layout/MobileDock";
import { Navbar } from "@/components/layout/Navbar";
import { Backdrop } from "@/components/ui/Backdrop";

const geist = localFont({
  src: "./fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ToneLens: Sentiment Analysis for Hinglish",
    template: "%s | ToneLens",
  },
  description:
    "ToneLens reads Hinglish (Hindi-English code-mixed) reviews and tells you whether they are positive, negative or neutral, the mood of each part, the language of each word and which words drove the decision. Powered by a fine-tuned MuRIL model.",
  openGraph: {
    title: "ToneLens: Sentiment Analysis for Hinglish",
    description:
      "AI that understands Hinglish the way people actually write it.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbfaf9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-dvh font-sans">
        <Backdrop />
        <Navbar />
        <main className="overflow-x-clip">{children}</main>
        <Footer />
        <MobileDock />
      </body>
    </html>
  );
}
