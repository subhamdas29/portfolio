import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-mono" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });

export const metadata: Metadata = {
  metadataBase: new URL("https://subhamdas.tech"),
  title: "Subham Das — backend engineer",
  description: "Portfolio of Subham Das — backend engineer building event-driven, fault-tolerant systems. Watch out for miku.",
  openGraph: {
    title: "Subham Das — backend engineer",
    description: "Kafka, Redis, sagas and sockets. Plus a small robot called miku.",
    images: ["/assets/personalpic.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
