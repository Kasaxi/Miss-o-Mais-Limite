import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termos de Uso | Missão Mais Limite",
  description:
    "Condições de compra e uso do Missão Mais Limite: o que o material é, o que não é, entrega e direito de arrependimento.",
};

export default function TermosLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
