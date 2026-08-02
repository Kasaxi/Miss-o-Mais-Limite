import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title =
  "Missão Mais Limite | 10 missões para fortalecer seu perfil de crédito";
const description =
  "Um PDF prático com 10 missões para entender os fatores que influenciam seu perfil de crédito e agir com mais clareza.";

// Set NEXT_PUBLIC_SITE_URL to the published domain so the canonical link and the
// Open Graph image resolve to absolute URLs. Without it, Next keeps them
// relative, which still renders but is not shareable.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title,
  description,
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: [
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icon-32.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Missão Mais Limite",
    title,
    description,
    ...(siteUrl ? { url: "/" } : {}),
    images: [
      {
        url: "/og-missao.png",
        width: 1200,
        height: 630,
        alt: "Missão Mais Limite — 10 missões para fortalecer seu perfil de crédito",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-missao.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
