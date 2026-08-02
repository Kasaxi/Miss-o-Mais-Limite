"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MOEDA, NOME_DO_PRODUTO, PRECO, rastrear } from "../meta-pixel";

/**
 * O Purchase desta página é OPT-IN e vem desligado.
 *
 * A SyncPay já tem o pixel conectada no painel dela e dispara PURCHASE por
 * conta própria. Disparar aqui também faria a Meta contar duas vendas para cada
 * compra: o relatório mostraria o dobro do faturamento, o custo por venda
 * apareceria pela metade, e a campanha seria escalada em cima de um número
 * falso. Entre perder um evento e contar em dobro, perder é o erro barato.
 *
 * Ligue com NEXT_PUBLIC_META_PURCHASE_ON_THANK_YOU=true apenas se confirmar, no
 * "Testar eventos" do Gerenciador, que a SyncPay NÃO está enviando o Purchase —
 * ou se conseguir fazer os dois lados usarem o mesmo `event_id`.
 */
const dispararPurchase =
  process.env.NEXT_PUBLIC_META_PURCHASE_ON_THANK_YOU === "true";

/**
 * Nomes que a SyncPay pode usar para devolver o identificador da transação no
 * redirecionamento. O primeiro que aparecer na URL vira o `event_id` do evento.
 *
 * Esse identificador é o que permite deduplicar: quem envia pelo navegador e
 * quem envia pelo servidor precisam mandar o MESMO valor para a Meta entender
 * que é a mesma compra.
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

    if (!dispararPurchase) return;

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
