import Link from "next/link";
import { PRODUTO, responsavel, ultimaAtualizacao } from "../legal";

export default function Privacidade() {
  return (
    <main className="legal">
      <div className="legal-card">
        <Link className="legal-back" href="/">
          <span aria-hidden="true">←</span> Voltar para a página
        </Link>

        <span className="kicker">Última atualização: {ultimaAtualizacao}</span>
        <h1>Política de Privacidade</h1>
        <p className="legal-lead">
          Esta política explica quais dados o site do {PRODUTO} coleta, por que
          coleta, com quem compartilha e como você pode exercer seus direitos
          sob a Lei Geral de Proteção de Dados (Lei 13.709/2018).
        </p>

        <h2>1. Quem é o responsável</h2>
        <p>
          O responsável pelo tratamento dos seus dados — o controlador, no termo
          da LGPD — é:
        </p>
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

        <h2>2. Quais dados são coletados</h2>
        <p>
          Este site <strong>não tem formulários</strong> e não pede nenhum dado
          para você navegar. Você não precisa informar CPF, renda, número de
          cartão, senha ou extrato bancário em nenhum momento.
        </p>

        <h3>2.1. Dados de navegação, se você consentir</h3>
        <p>
          Se você aceitar os cookies de publicidade, o Pixel da Meta passa a
          registrar dados de navegação: endereço IP, tipo de dispositivo e
          navegador, páginas visitadas, cliques nos botões de compra e um
          identificador de cookie. Sem o seu aceite esse recurso não é carregado
          e nada disso é coletado.
        </p>

        <h3>2.2. Dados da compra</h3>
        <p>
          O pagamento acontece fora deste site, no ambiente da{" "}
          <strong>SyncPay</strong>, que é quem coleta e processa nome, e-mail,
          telefone, CPF e os dados de pagamento necessários para concluir a
          transação. Recebemos dessa plataforma a confirmação do pagamento e os
          dados de contato necessários para entregar o material e dar suporte.
        </p>

        <h2>3. Para que os dados são usados</h2>
        <ul>
          <li>
            <strong>Entregar o produto</strong> e prestar suporte sobre a compra.
          </li>
          <li>
            <strong>Cumprir obrigações legais</strong>, como guarda de registros
            fiscais e de transação.
          </li>
          <li>
            <strong>Medir e otimizar anúncios</strong> na Meta — apenas com o seu
            consentimento.
          </li>
        </ul>
        <p>
          Seus dados <strong>não são vendidos</strong> e não são usados para
          análise ou concessão de crédito. Não somos instituição financeira nem
          consultamos o seu CPF em birô de crédito.
        </p>

        <h2>4. Base legal</h2>
        <ul>
          <li>
            <strong>Execução de contrato</strong> (art. 7º, V) para os dados da
            compra e a entrega do material.
          </li>
          <li>
            <strong>Cumprimento de obrigação legal</strong> (art. 7º, II) para os
            registros que a legislação exige guardar.
          </li>
          <li>
            <strong>Consentimento</strong> (art. 7º, I) para os cookies de
            publicidade, que você pode dar ou recusar livremente e revogar
            quando quiser.
          </li>
        </ul>

        <h2>5. Com quem os dados são compartilhados</h2>
        <ul>
          <li>
            <strong>SyncPay</strong> — processamento do pagamento.
          </li>
          <li>
            <strong>Meta Platforms</strong> — mensuração de anúncios, somente se
            você consentir. Dados pessoais enviados a ela seguem criptografados
            com hash, nunca em texto legível.
          </li>
          <li>
            <strong>Vercel</strong> — hospedagem do site.
          </li>
          <li>
            <strong>Autoridades públicas</strong>, quando houver obrigação legal
            ou ordem judicial.
          </li>
        </ul>

        <h2>6. Transferência internacional</h2>
        <p>
          Meta e Vercel operam servidores fora do Brasil, o que implica
          transferência internacional dos dados tratados por elas. Essa
          transferência se apoia nas hipóteses do art. 33 da LGPD e nas
          cláusulas contratuais dessas plataformas.
        </p>

        <h2>7. Por quanto tempo os dados ficam guardados</h2>
        <p>
          Os dados da compra são mantidos pelo prazo necessário ao suporte e ao
          cumprimento das obrigações legais e fiscais, que em regra alcança cinco
          anos. Os cookies de publicidade seguem os prazos definidos pela Meta e
          podem ser apagados por você a qualquer momento nas configurações do seu
          navegador.
        </p>

        <h2>8. Seus direitos</h2>
        <p>
          O art. 18 da LGPD garante a você, a qualquer tempo e gratuitamente,
          pedir:
        </p>
        <ul>
          <li>confirmação de que tratamos seus dados e acesso a eles;</li>
          <li>correção de dados incompletos, inexatos ou desatualizados;</li>
          <li>
            anonimização, bloqueio ou eliminação de dados desnecessários ou
            tratados em desconformidade com a lei;
          </li>
          <li>portabilidade a outro fornecedor;</li>
          <li>
            eliminação dos dados tratados com base no seu consentimento, salvo os
            que a lei obriga a guardar;
          </li>
          <li>informação sobre com quem compartilhamos seus dados;</li>
          <li>revogação do consentimento.</li>
        </ul>
        <p>
          Para exercer qualquer um deles, escreva para{" "}
          <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a>. A
          resposta é enviada em até 15 dias.
        </p>

        <h2>9. Cookies e como revogar o consentimento</h2>
        <p>
          Usamos apenas cookies de publicidade, e apenas mediante aceite. Para
          mudar a sua escolha, clique em{" "}
          <strong>Preferências de cookies</strong>, no rodapé da página inicial.
          Recusar não limita nada: o site funciona igual e a compra continua
          disponível.
        </p>

        <h2>10. Menores de idade</h2>
        <p>
          O material é destinado a maiores de 18 anos e o site não coleta
          intencionalmente dados de crianças e adolescentes. Se identificarmos
          esse tipo de coleta, os dados são eliminados.
        </p>

        <h2>11. Segurança</h2>
        <p>
          Adotamos medidas técnicas e administrativas para proteger os dados
          contra acesso não autorizado, perda ou destruição. Nenhum sistema é
          totalmente imune a incidentes; se algum ocorrer e houver risco
          relevante a você, comunicaremos você e a ANPD, como manda o art. 48.
        </p>

        <h2>12. Mudanças nesta política</h2>
        <p>
          Esta política pode ser atualizada. A data da última revisão fica
          sempre no topo desta página, e mudanças relevantes serão comunicadas
          no próprio site.
        </p>

        <p className="legal-nota">
          Dúvidas sobre privacidade:{" "}
          <a href={`mailto:${responsavel.email}`}>{responsavel.email}</a>
        </p>

        <div className="legal-links">
          <Link href="/termos">Termos de Uso</Link>
          <Link href="/">Página inicial</Link>
        </div>
      </div>
    </main>
  );
}
