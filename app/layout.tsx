import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined,
  title: {
    default: "YUSRA SHOWROOM",
    template: "%s | YUSRA SHOWROOM",
  },
  description:
    "MG شۆڕوم — دیزاینی ناوەوەی مۆدێرن بۆ ماڵ، ئۆفیس و ڤێلا. پۆرتفۆلیۆی دیزاینەکان، وێنەی کوالیتی بەرز و زانیاری لقەکان.",
  applicationName: "YUSRA SHOWROOM",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "YUSRA SHOWROOM",
  },
  openGraph: {
    type: "website",
    locale: "ckb",
    siteName: "YUSRA SHOWROOM",
    title: "MG شۆڕوم — دیزاینی ناوەوە",
    description:
      "دیزاینی ناوەوەی مۆدێرن بۆ ماڵ، ئۆفیس و ڤێلا — پۆرتفۆلیۆی تەواو و زانیاری پەیوەندی.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0b0a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ckb" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Zain:wght@300;400;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
