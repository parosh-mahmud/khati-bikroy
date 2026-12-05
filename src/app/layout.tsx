import type { Metadata, Viewport } from "next";
import { Galada, Hind_Siliguri, Inter } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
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
  themeColor: "#1f5130",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${hind.variable} ${galada.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
