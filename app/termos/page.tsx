import Link from "next/link";
import { PRECO_EXIBIDO, PRODUTO, responsavel, ultimaAtualizacao } from "../legal";

export default function Termos() {
  return (
    <main className="legal">
      <div className="legal-card">
        <Link className="legal-back" href="/">
          <span aria-hidden="true">←</span> Voltar para a página
        </Link>

        <span className="kicker">Última atualização: {ultimaAtualizacao}</span>
        <h1>Termos de Uso</h1>
        <p className="legal-lead">
          Estas condições valem para a compra e o uso do {PRODUTO}. Ao concluir a
          compra, você declara que leu e concorda com elas.
        </p>

        <h2>1. Quem vende</h2>
        <ul className="legal-dados">
          <li>
            <strong>{responsavel.nome}</strong>
          </li>
          <li>
            {responsavel.documentoRotulo}: {responsavel.documento}
          </li>
          <li>
            Contato: <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a>
          </li>
        </ul>

        <h2>2. O que é o produto</h2>
        <p>
          O {PRODUTO} é um <strong>material educativo em PDF</strong>, com 10
          missões práticas sobre fatores que costumam influenciar a análise de
          perfil de crédito e sobre como se organizar melhor para futuras
          análises.
        </p>

        <h2>3. O que o produto não é</h2>
        <p>
          Esta é a parte mais importante destes termos, e ela é escrita sem
          rodeio:
        </p>
        <ul>
          <li>
            <strong>Não somos instituição financeira</strong>, correspondente
            bancário, birô de crédito ou consultoria de crédito.
          </li>
          <li>
            <strong>Não garantimos</strong> aumento de limite, aprovação de
            cartão, empréstimo, financiamento ou qualquer outro resultado. Quem
            decide é sempre a instituição financeira, por critérios próprios que
            não controlamos.
          </li>
          <li>
            <strong>Não intermediamos crédito</strong>, não negociamos dívidas e
            não fazemos qualquer contato com bancos em seu nome.
          </li>
          <li>
            <strong>Não consultamos seu CPF</strong> e não pedimos senha, dados
            bancários ou de cartão em nenhum momento.
          </li>
          <li>
            Não é curso, mentoria, consultoria individual, grupo de mensagens nem
            acompanhamento personalizado.
          </li>
        </ul>
        <p>
          O resultado de cada pessoa depende da situação dela e das decisões de
          cada instituição financeira. O material entrega informação e um plano
          de ação, não promessa.
        </p>

        <h2>4. Preço e pagamento</h2>
        <p>
          O valor é de <strong>{PRECO_EXIBIDO}</strong>, em pagamento único, sem
          mensalidade e sem cobrança recorrente. O pagamento é processado pela{" "}
          <strong>SyncPay</strong>, em ambiente próprio dela; este site não
          armazena dados de pagamento.
        </p>
        <p>
          Preços promocionais valem enquanto estiverem anunciados na página e
          podem ser alterados a qualquer momento, sem efeito sobre compras já
          concluídas.
        </p>

        <h2>5. Entrega</h2>
        <p>
          O produto é digital. Após a confirmação do pagamento, o acesso é
          enviado para o e-mail informado na compra — no Pix, isso costuma levar
          poucos minutos. Confira também as pastas de spam e promoções.
        </p>
        <p>
          Se o material não chegar, escreva para{" "}
          <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a> que
          reenviamos o acesso.
        </p>

        <h2>6. Direito de arrependimento</h2>
        <p>
          Como a compra é feita fora de estabelecimento comercial, o{" "}
          <strong>art. 49 do Código de Defesa do Consumidor</strong> garante a
          você <strong>7 dias corridos</strong>, contados do recebimento do
          material, para desistir da compra sem precisar justificar. Basta
          escrever para{" "}
          <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a> dentro
          desse prazo, e o valor pago é devolvido integralmente pelo mesmo meio
          de pagamento.
        </p>

        <h2>7. Uso do material</h2>
        <p>
          A compra dá a você uma licença de uso pessoal e intransferível. Você
          pode ler no celular, no computador e imprimir para uso próprio.
        </p>
        <p>Não é permitido:</p>
        <ul>
          <li>revender, distribuir, compartilhar ou publicar o material;</li>
          <li>reproduzir o conteúdo, no todo ou em parte, sem autorização;</li>
          <li>usar o conteúdo para criar produto derivado ou concorrente.</li>
        </ul>
        <p>
          O conteúdo é protegido pela Lei 9.610/1998, e o uso indevido sujeita o
          responsável às sanções cabíveis.
        </p>

        <h2>8. Responsabilidade</h2>
        <p>
          O material tem caráter informativo e educativo. As decisões que você
          tomar a partir dele são suas, e não respondemos por resultados
          financeiros, decisões de crédito de terceiros ou consequências do uso
          das informações. Isso não afasta as responsabilidades que o Código de
          Defesa do Consumidor impõe ao fornecedor.
        </p>

        <h2>9. Suporte</h2>
        <p>
          O canal de atendimento é o e-mail{" "}
          <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a>. O
          suporte cobre acesso, entrega e problemas com a compra — não inclui
          orientação individual sobre a sua situação financeira.
        </p>

        <h2>10. Privacidade</h2>
        <p>
          O tratamento dos seus dados é descrito na{" "}
          <Link href="/privacidade">Política de Privacidade</Link>, que faz parte
          destes termos.
        </p>

        <h2>11. Mudanças</h2>
        <p>
          Estes termos podem ser atualizados. A data da última revisão fica no
          topo desta página, e a versão aplicável a cada compra é a que estava
          publicada no momento dela.
        </p>

        <h2>12. Foro</h2>
        <p>
          Aplica-se a legislação brasileira. Fica eleito o foro do domicílio do
          consumidor para dirimir controvérsias, conforme o Código de Defesa do
          Consumidor.
        </p>

        <p className="legal-nota">
          Dúvidas sobre estes termos:{" "}
          <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a>
        </p>

        <div className="legal-links">
          <Link href="/privacidade">Política de Privacidade</Link>
          <Link href="/">Página inicial</Link>
        </div>
      </div>
    </main>
  );
}
