"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MOEDA, NOME_DO_PRODUTO, PRECO, rastrear } from "../meta-pixel";

/**
 * Nomes que a SyncPay pode usar para devolver o identificador da transação no
 * redirecionamento. O primeiro que aparecer na URL vira o `event_id` do evento.
 *
 * Esse identificador é o que impede a compra de ser contada duas vezes quando a
 * API de Conversões entrar no ar: os dois lados precisam mandar o MESMO valor.
 * Se nenhum deles vier na URL, o Purchase é enviado sem `event_id` — melhor um
 * evento sem deduplicação do que evento nenhum — e aí a configuração do
 * redirecionamento no painel da SyncPay precisa ser corrigida antes de ligar a
 * API de Conversões.
 */
const CHAVES_DE_TRANSACAO = [
  "idTransaction",
  "id_transaction",
  "transactionId",
  "transaction_id",
  "id",
];

function lerIdDaTransacao(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const parametros = new URLSearchParams(window.location.search);
  for (const chave of CHAVES_DE_TRANSACAO) {
    const valor = parametros.get(chave)?.trim();
    if (valor) return valor;
  }
  return undefined;
}

export default function Obrigado() {
  const enviado = useRef(false);
  const [idDaTransacao, setIdDaTransacao] = useState<string>();

  useEffect(() => {
    if (enviado.current) return;
    enviado.current = true;

    const id = lerIdDaTransacao();
    setIdDaTransacao(id);

    rastrear(
      "Purchase",
      {
        content_name: NOME_DO_PRODUTO,
        content_type: "product",
        value: PRECO,
        currency: MOEDA,
      },
      id ? { eventID: id } : undefined,
    );
  }, []);

  return (
    <main className="thanks">
      <div className="thanks-card">
        <span className="thanks-mark" aria-hidden="true">
          ✓
        </span>
        <span className="kicker">Pagamento recebido</span>
        <h1>Pronto. O material está a caminho do seu e-mail.</h1>
        <p>
          O PDF com as 10 missões é enviado para o e-mail informado na compra
          assim que o pagamento é confirmado. No Pix isso costuma levar poucos
          minutos.
        </p>

        <ol className="thanks-steps">
          <li>
            <strong>Confira a caixa de entrada</strong> do e-mail que você usou
            na compra.
          </li>
          <li>
            <strong>Olhe também o spam e as promoções.</strong> É onde a
            primeira mensagem costuma parar.
          </li>
          <li>
            <strong>Comece pela Missão 1.</strong> Ela dá para fazer hoje, em
            poucos minutos.
          </li>
        </ol>

        <p className="thanks-note">
          Não chegou depois de alguns minutos? Responda o e-mail da compra que a
          gente reenvia o acesso.
        </p>

        {idDaTransacao ? (
          <p className="thanks-id">
            Código da compra: <strong>{idDaTransacao}</strong>
          </p>
        ) : null}

        <Link className="button button-primary" href="/">
          Voltar para a página <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
