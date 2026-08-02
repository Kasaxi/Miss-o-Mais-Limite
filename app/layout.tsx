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

/**
 * Domínio publicado, usado na URL canônica e para tornar absoluta a imagem de
 * Open Graph — sem ele o link não monta preview no WhatsApp e nas redes.
 *
 * Resolve sozinho na Vercel: `VERCEL_PROJECT_PRODUCTION_URL` é o domínio de
 * produção do projeto e fica disponível no build, então não é preciso saber o
 * endereço antes do primeiro deploy. É de propósito que não se usa `VERCEL_URL`,
 * que muda a cada deploy e apontaria a canônica para uma URL descartável.
 *
 * Este arquivo é server component, então lê as variáveis sem o prefixo
 * NEXT_PUBLIC_. Definir `NEXT_PUBLIC_SITE_URL` tem prioridade e é o que passa a
 * valer quando houver domínio próprio.
 */
function resolveSiteUrl(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit;

  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelDomain) return `https://${vercelDomain}`;

  return undefined;
}

const siteUrl = resolveSiteUrl();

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
