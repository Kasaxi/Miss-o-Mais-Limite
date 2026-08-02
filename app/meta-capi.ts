/**
 * API de Conversões da Meta — envio de eventos pelo servidor.
 *
 * Só use a partir de código de servidor (route handlers). O token de acesso
 * NUNCA pode chegar ao navegador: ele dá acesso de escrita ao conjunto de
 * dados, então mora em `META_CAPI_ACCESS_TOKEN`, sem o prefixo NEXT_PUBLIC_.
 *
 * O evento enviado aqui é o mesmo `Purchase` que a página /obrigado dispara
 * pelo navegador. Os dois carregam o mesmo `event_id` — o identificador da
 * transação — e por isso a Meta conta uma compra só, completando o registro com
 * o que chegar depois. Se os IDs divergirem, cada venda aparece duas vezes e o
 * custo por venda no relatório vira metade do real.
 */
import { MOEDA, NOME_DO_PRODUTO, PRECO, metaPixelId } from "./meta-pixel";

const VERSAO_DA_API = process.env.META_GRAPH_API_VERSION?.trim() || "v23.0";

export type DadosDoComprador = {
  email?: string;
  telefone?: string;
  nome?: string;
  documento?: string;
};

/** A Meta exige SHA-256 em todo dado pessoal. Texto puro é rejeitado. */
async function hash(valor: string): Promise<string> {
  const bytes = new TextEncoder().encode(valor);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const apenasDigitos = (valor: string) => valor.replace(/\D/g, "");

/**
 * A Meta espera o telefone com código do país e sem símbolos. Números
 * brasileiros costumam chegar do checkout sem o 55, com 10 ou 11 dígitos.
 */
function normalizarTelefone(bruto: string): string | undefined {
  const digitos = apenasDigitos(bruto);
  if (digitos.length < 10) return undefined;
  if (digitos.length <= 11) return `55${digitos}`;
  return digitos;
}

async function montarUserData(comprador: DadosDoComprador) {
  const userData: Record<string, string[]> = {};

  const email = comprador.email?.trim().toLowerCase();
  if (email && email.includes("@")) userData.em = [await hash(email)];

  const telefone = comprador.telefone && normalizarTelefone(comprador.telefone);
  if (telefone) userData.ph = [await hash(telefone)];

  const nome = comprador.nome?.trim().toLowerCase();
  if (nome) {
    const partes = nome.split(/\s+/).filter(Boolean);
    if (partes.length > 0) userData.fn = [await hash(partes[0])];
    if (partes.length > 1) userData.ln = [await hash(partes[partes.length - 1])];
  }

  const documento = comprador.documento && apenasDigitos(comprador.documento);
  if (documento) userData.external_id = [await hash(documento)];

  return userData;
}

export type ResultadoDoEnvio =
  | { ok: true; eventsReceived?: number }
  | { ok: false; motivo: string };

/**
 * Envia o Purchase. Devolve o motivo em vez de lançar, porque quem chama é um
 * webhook: falhar aqui não pode derrubar a resposta ao provedor de pagamento.
 */
export async function enviarCompra({
  eventId,
  comprador,
  ocorridoEm,
  urlDaPagina,
  valor = PRECO,
}: {
  eventId: string;
  comprador: DadosDoComprador;
  ocorridoEm?: number;
  urlDaPagina?: string;
  valor?: number;
}): Promise<ResultadoDoEnvio> {
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  if (!token) return { ok: false, motivo: "META_CAPI_ACCESS_TOKEN não definido" };
  if (!metaPixelId) return { ok: false, motivo: "ID do conjunto de dados vazio" };

  const userData = await montarUserData(comprador);

  const evento: Record<string, unknown> = {
    event_name: "Purchase",
    // Em segundos. A Meta recusa evento com mais de 7 dias.
    event_time: Math.floor((ocorridoEm ?? Date.now()) / 1000),
    event_id: eventId,
    action_source: "website",
    user_data: userData,
    custom_data: {
      content_name: NOME_DO_PRODUTO,
      content_type: "product",
      value: valor,
      currency: MOEDA,
    },
  };
  if (urlDaPagina) evento.event_source_url = urlDaPagina;

  const corpo: Record<string, unknown> = { data: [evento] };

  // Enquanto estiver preenchido, o evento aparece só na aba "Testar eventos" e
  // não entra nos relatórios. Deixe vazio depois de validar.
  const codigoDeTeste = process.env.META_CAPI_TEST_EVENT_CODE?.trim();
  if (codigoDeTeste) corpo.test_event_code = codigoDeTeste;

  const url = `https://graph.facebook.com/${VERSAO_DA_API}/${metaPixelId}/events?access_token=${encodeURIComponent(token)}`;

  try {
    const resposta = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });

    const texto = await resposta.text();
    if (!resposta.ok) {
      return { ok: false, motivo: `Meta respondeu ${resposta.status}: ${texto.slice(0, 400)}` };
    }

    let recebidos: number | undefined;
    try {
      recebidos = JSON.parse(texto)?.events_received;
    } catch {
      // Resposta fora do formato esperado não invalida o envio.
    }
    return { ok: true, eventsReceived: recebidos };
  } catch (erro) {
    return {
      ok: false,
      motivo: `Falha de rede ao chamar a Meta: ${erro instanceof Error ? erro.message : String(erro)}`,
    };
  }
}
