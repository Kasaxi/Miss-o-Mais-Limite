import type { Metadata } from "next";

// A página só faz sentido para quem acabou de pagar, e indexá-la faria o Google
// mandar gente para uma confirmação de compra que nunca aconteceu — além de
// inflar o Purchase com visitas orgânicas.
export const metadata: Metadata = {
  title: "Compra confirmada | Missão Mais Limite",
  description: "Confirmação da compra do Missão Mais Limite.",
  robots: { index: false, follow: false },
};

export default function ObrigadoLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
