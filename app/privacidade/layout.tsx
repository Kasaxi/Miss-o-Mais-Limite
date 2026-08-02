import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade | Missão Mais Limite",
  description:
    "Quais dados o site coleta, por que coleta, com quem compartilha e como exercer seus direitos sob a LGPD.",
};

export default function PrivacidadeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
