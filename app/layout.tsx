import type { Metadata } from "next";
import { Geologica } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const latin = Geologica({ subsets: ["latin"], variable: "--ui" });

const title = "Barzi Bahaalddin, software and data";
const description =
  "Barzi Bahaalddin builds apps and websites in Kurdish, Arabic and English, and leads customer care at Ruyat Technologies in the Kurdistan Region of Iraq.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Barzi Bahaalddin" },
  description,
  openGraph: { title, description, type: "website", siteName: "Barzi Bahaalddin" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={latin.variable} data-scroll-behavior="smooth">
      <body>
        <a className="btn skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
