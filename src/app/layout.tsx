import type { Metadata, Viewport } from "next";
import { Galada, Hind_Siliguri, Inter } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/lib/site";
import "./globals.css";

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

// Hind Siliguri draws ১ so small that it is hard to read, so the digits ০-৯ (and
// nothing else) come from Noto Sans Bengali (SIL Open Font License).
const digits = localFont({
  src: "../assets/fonts/bangla-digits.woff2",
  variable: "--font-digits",
  weight: "400 700",
  declarations: [{ prop: "unicode-range", value: "U+09E6-09EF" }],
  adjustFontFallback: false, // its fallback would take over every other letter
});

const galada = Galada({
  variable: "--font-galada",
  subsets: ["bengali", "latin"],
  weight: "400",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.nameBn} - ${site.nameEn} | দেশের খাঁটি পণ্য`,
    template: `%s | ${site.nameBn} - ${site.nameEn}`,
  },
  description: site.descriptionEn,
  openGraph: {
    siteName: `${site.nameBn} - ${site.nameEn}`,
    locale: "bn_BD",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#2d6a3e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${digits.variable} ${hind.variable} ${galada.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
