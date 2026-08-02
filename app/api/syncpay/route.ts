/**
 * Webhook da SyncPay → Purchase na API de Conversões da Meta.
 *
 * Existe porque a página /obrigado só registra quem volta ao site depois de
 * pagar. Quem paga o Pix e fecha o navegador não é contabilizado por lá, e isso
 * é bastante gente. Aqui o evento sai do servidor assim que o pagamento
 * confirma, independente do retorno da pessoa, de bloqueador ou de iPhone.
 *
 * Configure no painel da SyncPay a URL de webhook apontando para:
 *   https://SEU-DOMINIO/api/syncpay?secret=<SYNCPAY_WEBHOOK_SECRET>
 *
 * O segredo não é decoração: sem ele qualquer pessoa que descubra a URL poderia
 * postar compras falsas, e a Meta passaria a otimizar a campanha para o público
 * errado — um estrago caro e difícil de perceber.
 */
import { enviarCompra, type DadosDoComprador } from "../../meta-capi";

export const dynamic = "force-dynamic";

/**
 * Valores de status que significam pagamento confirmado.
 *
 * Cuidado com `success`: no payload da SyncPay ele aparece junto de
 * `status_transaction: "WAITING_FOR_APPROVAL"`, ou seja, indica que a
 * requisição deu certo e NÃO que o pagamento caiu. Por isso ele fica de fora da
 * lista padrão — tratá-lo como pago dispararia Purchase em Pix ainda pendente.
 * Ajuste por SYNCPAY_PAID_STATUSES depois de conferir um webhook real.
 */
const STATUS_PAGOS_PADRAO = [
  "paid",
  "paid_out",
  "approved",
  "aprovado",
  "completed",
  "concluido",
  "concluído",
];

function statusPagos(): string[] {
  const configurado = process.env.SYNCPAY_PAID_STATUSES?.trim();
  if (!configurado) return STATUS_PAGOS_PADRAO;
  return configurado
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

/** Comparação de tempo constante, para o segredo não vazar por timing. */
function segredoConfere(recebido: string, esperado: string): boolean {
  if (recebido.length !== esperado.length) return false;
  let diferenca = 0;
  for (let i = 0; i < recebido.length; i += 1) {
    diferenca |= recebido.charCodeAt(i) ^ esperado.charCodeAt(i);
  }
  return diferenca === 0;
}

type Json = Record<string, unknown>;

const ehObjeto = (v: unknown): v is Json =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Procura uma chave em qualquer profundidade, sem diferenciar maiúsculas ou
 * separadores. O payload da SyncPay às vezes vem na raiz e às vezes dentro de
 * `data`, e o mesmo campo aparece como `idTransaction` e `idtransaction`.
 */
function buscar(payload: unknown, nomes: string[]): string | undefined {
  const alvos = new Set(nomes.map((n) => n.toLowerCase().replace(/[_-]/g, "")));
  const fila: unknown[] = [payload];

  while (fila.length > 0) {
    const atual = fila.shift();
    if (!ehObjeto(atual)) continue;

    for (const [chave, valor] of Object.entries(atual)) {
      if (ehObjeto(valor) || Array.isArray(valor)) {
        fila.push(valor);
        continue;
      }
      if (valor === null || valor === undefined || valor === "") continue;
      if (alvos.has(chave.toLowerCase().replace(/[_-]/g, ""))) {
        return String(valor);
      }
    }
  }
  return undefined;
}

function responder(corpo: Json, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export async function POST(request: Request) {
  const segredoEsperado = process.env.SYNCPAY_WEBHOOK_SECRET?.trim();
  if (!segredoEsperado) {
    // Sem segredo configurado o endpoint fica aberto, então ele se recusa a
    // funcionar em vez de aceitar qualquer POST.
    return responder({ erro: "SYNCPAY_WEBHOOK_SECRET não configurado" }, 503);
  }

  const url = new URL(request.url);
  const segredoRecebido =
    url.searchParams.get("secret") ?? request.headers.get("x-webhook-secret") ?? "";
  if (!segredoConfere(segredoRecebido, segredoEsperado)) {
    return responder({ erro: "não autorizado" }, 401);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return responder({ erro: "corpo não é JSON" }, 400);
  }

  const statusBruto =
    buscar(payload, ["status_transaction", "statusTransaction"]) ??
    buscar(payload, ["status"]) ??
    "";
  const status = statusBruto.toLowerCase();

  const idDaTransacao = buscar(payload, [
    "idTransaction",
    "idtransaction",
    "transaction_id",
    "transactionId",
    "externalreference",
    "id",
  ]);

  if (!statusPagos().includes(status)) {
    // Responder 200 evita que a SyncPay fique reenviando um webhook que está
    // correto — ele só não representa uma compra confirmada.
    console.log(
      `[syncpay] ignorado: status "${statusBruto}" não está em SYNCPAY_PAID_STATUSES (transação ${idDaTransacao ?? "sem id"})`,
    );
    return responder({ ok: true, acao: "ignorado", status: statusBruto });
  }

  if (!idDaTransacao) {
    console.error(
      "[syncpay] pagamento confirmado sem identificador de transação; sem ele não há deduplicação com o evento do navegador",
    );
    return responder({ ok: false, erro: "sem identificador de transação" }, 422);
  }

  const comprador: DadosDoComprador = {
    email: buscar(payload, ["email", "customer_email", "client_email", "mail"]),
    telefone: buscar(payload, ["phone", "telefone", "celular", "phone_number", "customer_phone"]),
    nome: buscar(payload, ["name", "nome", "client_name", "customer_name", "fullname"]),
    documento: buscar(payload, ["cpf", "document", "documento", "cpf_cnpj", "taxid"]),
  };

  const resultado = await enviarCompra({
    eventId: idDaTransacao,
    comprador,
    urlDaPagina: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  });

  if (!resultado.ok) {
    console.error(`[syncpay] falha ao enviar Purchase (${idDaTransacao}): ${resultado.motivo}`);
    // 500 faz a SyncPay tentar de novo. Como o event_id é o mesmo, a Meta
    // deduplica e a repetição não vira venda a mais.
    return responder({ ok: false, erro: resultado.motivo }, 500);
  }

  console.log(
    `[syncpay] Purchase enviado (${idDaTransacao}), eventos recebidos: ${resultado.eventsReceived ?? "?"}`,
  );
  return responder({ ok: true, acao: "enviado", eventId: idDaTransacao });
}

/** GET serve só para confirmar que a rota subiu; não envia nada. */
export async function GET() {
  return responder({
    ok: true,
    endpoint: "syncpay → meta capi",
    segredoConfigurado: Boolean(process.env.SYNCPAY_WEBHOOK_SECRET),
    tokenConfigurado: Boolean(process.env.META_CAPI_ACCESS_TOKEN),
    statusAceitos: statusPagos(),
  });
}
