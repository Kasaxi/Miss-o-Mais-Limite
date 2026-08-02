import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { metaPixelId } from "./meta-pixel";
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

/**
 * Código que a Meta pede para provar a posse do domínio, em Configurações do
 * negócio → Segurança da marca → Domínios. Sem a verificação não dá para
 * configurar a priorização de eventos, e sem priorização os eventos vindos de
 * iPhone chegam incompletos.
 *
 * Fica no código porque não é segredo — a tag é pública no HTML de qualquer
 * jeito — e assim a verificação não depende de configurar variável na
 * hospedagem. O valor abaixo é o do domínio missao-mais-limite.vercel.app; ao
 * apontar um domínio próprio, a Meta gera outro código e ele entra por
 * NEXT_PUBLIC_META_DOMAIN_VERIFICATION, que tem prioridade.
 */
const CODIGO_DE_VERIFICACAO_PADRAO = "ciqvlv15e1z6twbl6saicmbmuy3nai";

const metaDomainVerification =
  process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION?.trim() ||
  CODIGO_DE_VERIFICACAO_PADRAO;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl), alternates: { canonical: "/" } } : {}),
  title,
  description,
  other: {
    "codex-preview": "development",
  },
  ...(metaDomainVerification
    ? {
        verification: {
          other: { "facebook-domain-verification": metaDomainVerification },
        },
      }
    : {}),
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
        {metaPixelId ? (
          <>
            <Script id="meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');`}
            </Script>
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                alt=""
                src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              />
            </noscript>
          </>
        ) : null}
        {children}
      </body>
    </html>
  );
}
