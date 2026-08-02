/**
 * Conjunto de dados da Meta (o antigo Pixel).
 *
 * O ID fica no código para a página funcionar sem configuração, no mesmo
 * padrão do checkout. Definir NEXT_PUBLIC_META_PIXEL_ID sobrescreve, e definir
 * como string vazia desliga o rastreamento por completo — útil para publicar um
 * ambiente de teste sem sujar os dados da conta.
 */
const PIXEL_ID_PADRAO = "1098306936195713";

export const metaPixelId =
  process.env.NEXT_PUBLIC_META_PIXEL_ID ?? PIXEL_ID_PADRAO;

/** Mesmo valor exibido na oferta. Se o preço mudar, mude aqui também. */
export const PRECO = 39.9;
export const MOEDA = "BRL";
export const NOME_DO_PRODUTO = "Missão Mais Limite";

type PropriedadesDoEvento = Record<string, unknown>;

declare global {
  interface Window {
    fbq?: {
      (
        comando: string,
        evento: string,
        propriedades?: PropriedadesDoEvento,
        opcoes?: { eventID?: string },
      ): void;
      queue?: unknown[];
    };
  }
}

/**
 * Dispara um evento sem quebrar quando o fbq não existe — que é o caso normal,
 * não a exceção: bloqueador de anúncio, modo anônimo e recusa de cookies
 * impedem o script de carregar. A página não pode depender disso para nada.
 */
export function rastrear(
  evento: string,
  propriedades?: PropriedadesDoEvento,
  opcoes?: { eventID?: string },
) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  window.fbq("track", evento, propriedades, opcoes);
}

/** Disparado quando a pessoa sai da página em direção ao checkout. */
export function rastrearInicioDeCheckout() {
  rastrear("InitiateCheckout", {
    content_name: NOME_DO_PRODUTO,
    content_type: "product",
    value: PRECO,
    currency: MOEDA,
  });
}
