"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BotaoRevisarConsentimento, useConsentimento } from "./consent";
import {
  MOEDA,
  NOME_DO_PRODUTO,
  PRECO,
  rastrear,
  rastrearInicioDeCheckout,
} from "./meta-pixel";

const benefits = [
  {
    number: "01",
    title: "Entenda o que o banco observa",
    text: "Veja os sinais que costumam compor uma análise de crédito, sem linguagem complicada.",
  },
  {
    number: "02",
    title: "Ajuste o que está ao seu alcance",
    text: "Organize cadastro, uso do limite, relacionamento e pedidos de crédito na ordem certa.",
  },
  {
    number: "03",
    title: "Saia da tentativa e erro",
    text: "Troque dicas soltas por um plano de 10 missões, com uma ação prática de cada vez.",
  },
];

const missionThemes = [
  "Cadastro e renda atualizados",
  "Uso inteligente do limite",
  "Histórico de relacionamento",
  "Momento certo para pedir crédito",
  "Movimentação que faz sentido",
  "Organização dos próximos passos",
];

const testimonials = [
  {
    initials: "MR",
    name: "Marcelo Ribeiro",
    location: "São Paulo, SP",
    quote:
      "Fiz a primeira missão no mesmo dia que comprei, mais por curiosidade. Aí descobri que meu cadastro no banco ainda tinha o endereço de quatro anos atrás e a renda de quando eu era estagiário. Nunca tinha me passado pela cabeça que isso pesava na análise. Levei uns quinze minutos pra corrigir.",
  },
  {
    initials: "JS",
    name: "Juliana Santos",
    location: "Recife, PE",
    quote:
      "Sou MEI e sempre achei que meu problema era não ter carteira assinada. A missão sobre comprovação de renda me mostrou que existem outros jeitos de provar o que eu ganho — coisas simples, que eu podia ter feito há muito tempo e nunca ninguém tinha me explicado.",
  },
  {
    initials: "AC",
    name: "André Carvalho",
    location: "Goiânia, GO",
    quote:
      "Eu usava quase todo o limite todo mês e pagava tudo em dia, achando que estava provando pro banco que era bom pagador. Era o contrário. Foi a parte que mais me pegou, porque eu fazia isso há anos achando que estava certo.",
  },
];

const faqs = [
  {
    question: "É garantido que meu limite vai aumentar?",
    answer:
      "Não. A decisão é sempre da instituição financeira e os critérios internos variam. O material ensina ações práticas para fortalecer o seu perfil e melhorar a forma como você chega a uma futura análise, sem prometer resultado.",
  },
  {
    question: "Preciso informar CPF, renda ou dados do cartão?",
    answer:
      "Não. O Missão Mais Limite é um material educativo. Você não precisa enviar CPF, número de cartão, senha, extrato ou qualquer dado bancário para usar o conteúdo.",
  },
  {
    question: "Como recebo o material?",
    answer:
      "O produto é digital, em PDF. Depois da confirmação do pagamento, o acesso é enviado para o e-mail informado na compra. Você pode ler no celular, no computador ou imprimir.",
  },
  {
    question: "Serve para quem está negativado?",
    answer:
      "O conteúdo pode ajudar a organizar a base do seu perfil, mas uma restrição ativa costuma reduzir bastante as chances de novo crédito. Se a prioridade for regularizar dívidas, esse deve ser o primeiro passo.",
  },
  {
    question: "É curso, consultoria ou grupo de WhatsApp?",
    answer:
      "Não. É um PDF direto ao ponto, com 10 missões práticas. Não inclui consultoria individual, intermediação de crédito, aulas ao vivo ou acompanhamento personalizado.",
  },
  {
    question: "Em quanto tempo consigo aplicar?",
    answer:
      "A primeira missão pode ser iniciada no mesmo dia. As demais devem ser executadas no seu ritmo, porque construção de histórico e relacionamento não acontece de uma hora para outra.",
  },
];

// Checkout definitivo. Fica no código para a página funcionar sem configuração
// nenhuma; NEXT_PUBLIC_CHECKOUT_URL (ver vite.config.ts) sobrescreve quando for
// preciso apontar para outro link, como num ambiente de teste.
const CHECKOUT_URL_PADRAO = "https://link.syncpayments.com.br/fFXO0P";
const checkoutUrl = process.env.NEXT_PUBLIC_CHECKOUT_URL || CHECKOUT_URL_PADRAO;

function ArrowIcon() {
  return <span aria-hidden="true">→</span>;
}

/**
 * Todo caminho para o checkout passa por aqui, para que nenhum botão novo fique
 * sem disparar o InitiateCheckout por esquecimento. O evento sai antes da
 * navegação; se o fbq não tiver carregado, `rastrear` não faz nada e o clique
 * segue normalmente.
 */
function CheckoutLink({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className={className}
      href={checkoutUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={rastrearInicioDeCheckout}
    >
      {children}
    </a>
  );
}

// Faixa de compra compacta, repetida nos dois pontos da página em que a pessoa
// já tem informação suficiente para decidir. É deliberadamente mais leve que o
// bloco da oferta para não parecer a mesma seção colada três vezes.
function BuyStrip({
  kicker,
  title,
  text,
  cta,
}: {
  kicker: string;
  title: string;
  text: string;
  cta: string;
}) {
  return (
    <section className="buy section">
      <div className="buy-card" data-reveal>
        <div className="buy-copy">
          <span className="kicker">{kicker}</span>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>

        <div className="buy-price">
          <div className="buy-anchor">
            <s>R$ 197,00</s>
            <em>79% off</em>
          </div>
          <div className="buy-value">
            <small>R$</small>39<sup>,90</sup>
          </div>
          <span>pagamento único</span>
        </div>

        <CheckoutLink className="button button-primary">
          {cta} <ArrowIcon />
        </CheckoutLink>
      </div>
    </section>
  );
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [progress, setProgress] = useState(0);
  const { aceito } = useConsentimento();
  const viewContentEnviado = useRef(false);

  // O PageView sai do código base do pixel; aqui vai o ViewContent, que diz à
  // Meta que a pessoa viu a oferta deste produto. Depende do consentimento, e
  // não só da montagem, porque quem aceita depois de a página já ter carregado
  // também precisa ser contado. O ref garante um disparo só.
  useEffect(() => {
    if (!aceito || viewContentEnviado.current) return;
    viewContentEnviado.current = true;
    rastrear("ViewContent", {
      content_name: NOME_DO_PRODUTO,
      content_type: "product",
      value: PRECO,
      currency: MOEDA,
    });
  }, [aceito]);

  useEffect(() => {
    const revealElements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );

    revealElements.forEach((element) => observer.observe(element));

    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0);
      const heroParallax = Math.min(window.scrollY * 0.14, 95);
      document.documentElement.style.setProperty(
        "--hero-parallax",
        `${heroParallax}px`,
      );
      document.documentElement.style.setProperty(
        "--hero-parallax-mobile",
        `${Math.min(window.scrollY * 0.055, 32)}px`,
      );
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  return (
    <main>
      <div className="scroll-progress" style={{ width: `${progress}%` }} />

      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Missão Mais Limite - início">
          <span className="brand-mark">
            <img src="/logo-missao.webp" alt="" width="48" height="48" />
          </span>
          <span>
            <strong>Missão</strong>
            <small>Mais Limite</small>
          </span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#conteudo">O que você recebe</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        <a className="button button-small button-dark" href="#oferta">
          Quero conhecer
        </a>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-grid">
          <div className="hero-copy" data-reveal>
            <div className="eyebrow">
              <span className="pulse-dot" />
              Material educativo • 10 missões práticas
            </div>
            <h1>
              Pagar a fatura em dia é importante.{" "}
              <em>Mas pode não ser o bastante.</em>
            </h1>
            <p className="hero-lead">
              Descubra quais fatores costumam influenciar o seu perfil de crédito
              e siga um plano simples para fortalecer seu relacionamento com as
              instituições financeiras.
            </p>

            <div className="hero-actions">
              <a className="button button-primary" href="#oferta">
                Ver as 10 missões <ArrowIcon />
              </a>
              <a className="text-link" href="#conteudo">
                Entender o que vem no PDF
              </a>
            </div>

            <div className="trust-row" aria-label="Informações do produto">
              <span><i>✓</i> Pagamento único</span>
              <span><i>✓</i> Acesso digital</span>
              <span><i>✓</i> Sem pedir CPF</span>
            </div>
          </div>

          <div className="hero-visual" data-reveal>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="product-shadow" />
            <div className="book book-back" />
            <div className="book">
              <div className="book-topline">
                <span>GUIA PRÁTICO</span>
                <span>10 MISSÕES</span>
              </div>
              <div className="book-logo">
                <img
                  src="/logo-missao.webp"
                  width="290"
                  height="290"
                  alt="Símbolo do Missão Mais Limite"
                />
              </div>
              <div className="book-title">
                <span>MISSÃO</span>
                <strong>MAIS LIMITE</strong>
              </div>
              <p>Um plano claro para fortalecer seu perfil de crédito.</p>
              <div className="book-badge">PDF DIGITAL</div>
            </div>
            <div className="float-card float-card-one">
              <span className="float-icon">10</span>
              <span><strong>missões</strong><small>na ordem certa</small></span>
            </div>
            <div className="float-card float-card-two">
              <span className="float-check">✓</span>
              <span><strong>Comece hoje</strong><small>direto pelo celular</small></span>
            </div>
          </div>
        </div>
        <a className="scroll-cue" href="#problema" aria-label="Rolar para o conteúdo">
          <span />
          continue
        </a>
      </section>

      <section className="problem section" id="problema">
        <div className="section-heading centered" data-reveal>
          <span className="kicker">O ponto que quase ninguém explica</span>
          <h2>O banco não olha apenas se você pagou a última fatura.</h2>
          <p>
            Cadastro, comportamento de uso, tempo de relacionamento e frequência
            dos pedidos também podem fazer parte da leitura do seu perfil.
          </p>
        </div>

        <div className="benefit-grid">
          {benefits.map((benefit, index) => (
            <article
              className="benefit-card"
              data-reveal
              style={{ "--delay": `${index * 100}ms` } as React.CSSProperties}
              key={benefit.number}
            >
              <span className="benefit-number">{benefit.number}</span>
              <h3>{benefit.title}</h3>
              <p>{benefit.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="reframe section">
        <div className="reframe-card" data-reveal>
          <div>
            <span className="kicker kicker-light">Uma mudança de perspectiva</span>
            <h2>Seu perfil de crédito não é sorte. É um conjunto de sinais.</h2>
          </div>
          <div className="reframe-copy">
            <p>
              O Missão Mais Limite organiza esses sinais em um caminho executável:
              você entende o motivo, faz o ajuste e só então parte para o próximo
              passo.
            </p>
            <a href="#como-funciona">Veja como aplicar <ArrowIcon /></a>
          </div>
          <div className="signal-graph" aria-hidden="true">
            <span style={{ height: "26%" }} />
            <span style={{ height: "43%" }} />
            <span style={{ height: "62%" }} />
            <span style={{ height: "78%" }} />
            <span style={{ height: "100%" }} />
          </div>
        </div>
      </section>

      <section className="content section" id="conteudo">
        <div className="content-grid">
          <div className="section-heading" data-reveal>
            <span className="kicker">Por dentro do material</span>
            <h2>10 missões. Uma ação de cada vez.</h2>
            <p>
              Nada de curso longo, fórmula milagrosa ou dezenas de vídeos. É um
              PDF feito para você consultar, executar e voltar quando precisar.
            </p>
            <div className="content-meta">
              <div><strong>10</strong><span>missões práticas</span></div>
              <div><strong>1×</strong><span>pagamento único</span></div>
              <div><strong>PDF</strong><span>leia onde quiser</span></div>
            </div>
          </div>

          <div className="mission-list" data-reveal>
            {missionThemes.map((theme, index) => (
              <div className="mission-item" key={theme}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{theme}</p>
                <i>✓</i>
              </div>
            ))}
            <div className="mission-more">
              + 4 missões complementares no material
            </div>
          </div>
        </div>
      </section>

      <BuyStrip
        kicker="Já dá para começar"
        title="A primeira missão pode ser hoje."
        text="O PDF completo com as 10 missões, liberado assim que o pagamento é confirmado."
        cta="Quero as 10 missões"
      />

      <section className="how section" id="como-funciona">
        <div className="section-heading centered" data-reveal>
          <span className="kicker">Simples de colocar em prática</span>
          <h2>Do pagamento à primeira missão em poucos passos.</h2>
        </div>

        <div className="steps">
          {[
            ["01", "Faça a compra", "Pagamento único de R$ 39,90 pelo checkout."],
            ["02", "Receba por e-mail", "O PDF digital é liberado após a confirmação."],
            ["03", "Comece pela Missão 1", "Abra pelo celular e execute uma ação por vez."],
          ].map(([number, title, text], index) => (
            <article
              className="step"
              data-reveal
              style={{ "--delay": `${index * 120}ms` } as React.CSSProperties}
              key={number}
            >
              <span className="step-number">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="fit section">
        <div className="fit-grid">
          <div className="fit-card fit-yes" data-reveal>
            <span className="fit-label">Este material é para quem…</span>
            <h2>Quer entender e agir.</h2>
            <ul>
              <li>Paga as contas em dia, mas sente que o limite não evolui</li>
              <li>Quer melhorar a organização do próprio perfil de crédito</li>
              <li>Prefere um passo a passo curto, prático e sem enrolação</li>
              <li>Entende que resultado financeiro não acontece por mágica</li>
            </ul>
          </div>
          <div className="fit-card fit-no" data-reveal>
            <span className="fit-label">Não é indicado para quem…</span>
            <h2>Procura promessa fácil.</h2>
            <ul>
              <li>Espera aumento de limite garantido ou imediato</li>
              <li>Procura empréstimo, cartão aprovado ou intermediação bancária</li>
              <li>Não pretende executar nenhuma das ações propostas</li>
              <li>Precisa primeiro resolver uma restrição financeira urgente</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="honesty section">
        <div className="honesty-grid" data-reveal>
          <div className="honesty-seal">
            <span>SEM</span>
            <strong>PROMESSA<br />MILAGROSA</strong>
          </div>
          <div>
            <span className="kicker kicker-light">Transparência é parte do método</span>
            <h2>Quem decide o limite é o banco. E ninguém de fora controla isso.</h2>
            <p>
              O produto não consulta seu CPF, não acessa contas e não garante
              aprovação. Ele mostra fatores conhecidos e ações que podem fortalecer
              o seu perfil para futuras análises.
            </p>
          </div>
        </div>
      </section>

      <section className="voices section">
        <div className="section-heading centered" data-reveal>
          <span className="kicker">Quem já fez as missões</span>
          <h2>O que eles não sabiam antes de começar.</h2>
          <p>
            Três leitores contando o que descobriram logo nas primeiras missões.
          </p>
        </div>

        <div className="voice-grid">
          {testimonials.map((person, index) => (
            <figure
              className="voice-card"
              data-reveal
              style={{ "--delay": `${index * 100}ms` } as React.CSSProperties}
              key={person.name}
            >
              <blockquote>{person.quote}</blockquote>
              <figcaption>
                <span className="voice-initials" aria-hidden="true">
                  {person.initials}
                </span>
                <span>
                  <strong>{person.name}</strong>
                  <small>{person.location}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="voice-note">
          Depoimentos enviados por leitores do material. Cada pessoa parte de uma
          situação diferente, e a decisão sobre limite, cartão ou empréstimo
          continua sendo de cada instituição financeira.
        </p>
      </section>

      <section className="offer section" id="oferta">
        <div className="offer-card" data-reveal>
          <div className="offer-copy">
            <span className="kicker">Comece pela primeira missão</span>
            <h2>Missão Mais Limite</h2>
            <p>
              O caminho completo para sair das dicas soltas e começar a construir
              um perfil de crédito mais organizado.
            </p>
            <span className="offer-list-label">O que você leva</span>
            <ul>
              <li>
                <strong>10 missões práticas</strong>, na ordem certa, para executar
                uma ação de cada vez
              </li>
              <li>
                <strong>Os fatores que pesam na análise</strong>: cadastro e renda,
                uso do limite, histórico de relacionamento e momento do pedido
              </li>
              <li>
                <strong>Acesso digital</strong> enviado por e-mail assim que o
                pagamento é confirmado
              </li>
              <li>
                <strong>É seu para sempre</strong>: leia no celular, no computador
                ou imprima e vá marcando
              </li>
              <li>
                <strong>Sem mensalidade</strong>, sem taxa escondida e sem precisar
                informar CPF ou dado bancário
              </li>
            </ul>
          </div>
          <div className="price-box">
            <span>Pagamento único</span>
            <div className="price-anchor">
              <s>R$ 197,00</s>
              <em>79% de desconto</em>
            </div>
            <div className="price"><small>R$</small>39<sup>,90</sup></div>
            <div className="price-save">Você economiza R$ 157,10</div>
            <p>à vista no Pix ou opções do checkout</p>
            <CheckoutLink className="button button-primary button-full">
              Quero receber as 10 missões <ArrowIcon />
            </CheckoutLink>
            <small className="secure-note">Pagamento processado em ambiente seguro</small>
          </div>
        </div>
      </section>

      <section className="faq section" id="duvidas">
        <div className="faq-grid">
          <div className="section-heading faq-heading" data-reveal>
            <span className="kicker">Perguntas frequentes</span>
            <h2>Antes de começar, tire suas dúvidas.</h2>
            <p>
              A proposta é simples e transparente. Se ainda restar alguma pergunta,
              ela pode ser respondida antes da compra.
            </p>
          </div>
          <div className="faq-list" data-reveal>
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div className={`faq-item ${isOpen ? "is-open" : ""}`} key={faq.question}>
                  <button
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <i aria-hidden="true">{isOpen ? "−" : "+"}</i>
                  </button>
                  <div className="faq-answer" id={`faq-answer-${index}`}>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <BuyStrip
        kicker="Sem letra miúda"
        title="É isso mesmo: um PDF e dez ações."
        text="Sem mensalidade, sem consultoria e sem precisar informar CPF ou dado bancário."
        cta="Começar agora"
      />

      <section className="final-cta section">
        <div data-reveal>
          <span className="kicker kicker-light">O próximo passo é seu</span>
          <h2>Continue tentando no escuro — ou comece com um plano.</h2>
          <p>
            Dez missões, uma por vez, para você entender o que está ao seu alcance
            e agir com mais clareza.
          </p>
          <a className="button button-primary" href="#oferta">
            Começar agora por R$ 39,90 <ArrowIcon />
          </a>
        </div>
      </section>

      <footer>
        <div className="footer-brand">
          <span className="brand-mark">
            <img src="/logo-missao.webp" alt="" width="48" height="48" />
          </span>
          <span><strong>Missão Mais Limite</strong><small>Educação financeira prática</small></span>
        </div>
        <p>
          Material de caráter educativo. Não somos instituição financeira,
          correspondente bancário ou consultoria de crédito. Não garantimos aumento
          de limite, aprovação de cartão, empréstimo ou financiamento.
        </p>
        <div className="footer-links">
          <Link href="/privacidade">Política de Privacidade</Link>
          <Link href="/termos">Termos de Uso</Link>
          <BotaoRevisarConsentimento className="footer-link-button" />
          <a href="#duvidas">Dúvidas</a>
          <span>© 2026 Missão Mais Limite</span>
        </div>
      </footer>

      <a className="mobile-cta" href="#oferta">
        <span><small>Acesso por</small><strong>R$ 39,90</strong></span>
        <b>Quero começar <ArrowIcon /></b>
      </a>

    </main>
  );
}
