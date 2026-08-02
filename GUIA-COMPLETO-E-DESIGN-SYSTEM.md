# Missão Mais Limite — guia completo de implementação e Design System

Este pacote contém a versão completa da landing page **Missão Mais Limite**, correspondente ao visual publicado na versão 3. O objetivo deste documento é permitir que outra IA, designer ou desenvolvedor coloque a página no ar sem reinterpretar a identidade visual.

## 1. Instrução principal para outra IA

Use os arquivos deste projeto como fonte de verdade. Preserve estrutura, textos, hierarquia visual, responsividade e animações. Não troque tipografia, cores, espaçamentos, logo ou estilo dos componentes sem solicitação expressa.

Antes de publicar, faça apenas estes ajustes obrigatórios:

1. Conecte o botão principal da oferta ao checkout real.
2. Confirme o domínio e as informações legais do responsável pelo produto.
3. Teste o envio do produto após o pagamento.
4. Verifique a página em desktop e celular.
5. Preserve os avisos de que o resultado depende da análise de cada instituição financeira.

## 2. Tecnologia e arquivos principais

- Framework: Next.js 16 com React 19 e TypeScript.
- Runtime original: Vinext/Cloudflare.
- Estilos: CSS global com Tailwind importado, mas a interface é controlada principalmente por CSS próprio.
- Página principal: `app/page.tsx`.
- Design e responsividade: `app/globals.css`.
- Tipografias e metadados: `app/layout.tsx`.
- Logo oficial: `public/logo-missao.webp`.
- Dependências e scripts: `package.json` e `package-lock.json`.

Não é necessário banco de dados para esta landing page. As pastas de D1/Drizzle pertencem ao starter e não são usadas pela página atual.

## 3. Como executar

Requisitos:

- Node.js 22.13 ou superior.
- npm.

Comandos:

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```

Se a plataforma escolhida não aceitar Vinext, a outra IA pode migrar a interface para Next.js convencional, Vite/React ou HTML/CSS/JavaScript. A aparência e o comportamento devem continuar idênticos.

## 4. Ajuste obrigatório do checkout

No arquivo `app/page.tsx`, o botão da oferta ainda chama `handleDraftCheckout`, que exibe o aviso de versão para análise. Antes de publicar para vendas, substitua essa ação pelo link definitivo do checkout.

Implementação recomendada:

```tsx
const checkoutUrl = process.env.NEXT_PUBLIC_CHECKOUT_URL ?? "#";
```

Depois, substitua o botão da oferta por um link:

```tsx
<a
  className="button button-primary button-full"
  href={checkoutUrl}
  target="_blank"
  rel="noopener noreferrer"
>
  Quero receber as 10 missões <ArrowIcon />
</a>
```

Crie uma variável de ambiente na hospedagem:

```text
NEXT_PUBLIC_CHECKOUT_URL=https://URL-REAL-DO-CHECKOUT
```

Os CTAs do topo, hero, barra móvel e encerramento podem continuar apontando para `#oferta`. O botão dentro da oferta deve abrir o checkout real.

## 5. Design System oficial

### 5.1 Tipografia — especificação correta

A tipografia oficial do site publicado é:

- **Geist Sans**: todos os textos da interface, títulos, subtítulos, corpo, botões, navegação, preços, selos e legendas.
- **Georgia Italic**: somente o trecho de destaque em itálico do título principal do hero: “Mas pode não ser o bastante.”
- **Geist Mono**: carregada tecnicamente no layout, porém não é usada visualmente na página atual.

Carregamento exato em `app/layout.tsx`:

```tsx
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
```

Famílias CSS:

```css
body {
  font-family: var(--font-geist-sans), Arial, Helvetica, sans-serif;
}

.hero h1 em {
  font-family: Georgia, "Times New Roman", serif;
  font-style: italic;
}
```

Regra crítica: **não usar Inter, Poppins, Montserrat ou outra fonte como substituta principal**. Se a tecnologia de destino não oferecer `next/font`, carregar Geist por arquivo webfont ou pelo provedor oficial e manter Arial/Helvetica apenas como fallback.

### 5.2 Escala tipográfica

| Elemento | Tamanho | Peso | Entrelinha | Tracking |
| --- | ---: | ---: | ---: | ---: |
| H1 do hero | `clamp(3.1rem, 5.2vw, 5.55rem)` | 780 | 0.98 | -0.065em |
| Destaque Georgia no H1 | 82% do H1 | 500 | herdada | -0.055em |
| H2 principais | `clamp(2.25rem, 4vw, 4rem)` | 770 | 1.04 | -0.058em |
| H2 mobile | 2.5rem | 770 | 1.04 | -0.058em |
| Texto de abertura | 1.08rem | normal | 1.75 | normal |
| Corpo padrão | 1rem | normal | 1.75 | normal |
| Botões | 0.96rem | 800 | normal | normal |
| Kicker/eyebrow | 0.75rem | 800 | normal | 0.13em |
| Navegação | 0.88rem | 650 | normal | normal |
| Preço | 5.4rem | 820 | 1 | -0.085em |

No mobile, o H1 usa `clamp(2.72rem, 12vw, 4rem)` e o preço usa 4.7rem.

### 5.3 Paleta oficial

| Token | Hexadecimal | Uso |
| --- | --- | --- |
| `--navy-950` | `#06162D` | Fundo principal escuro, títulos, botões escuros |
| `--navy-900` | `#0A2344` | Seções escuras e CTA final |
| `--navy-800` | `#10345F` | Links e detalhes |
| `--navy-700` | `#1B4878` | Apoio visual, labels e subtítulos |
| `--lime` | `#75E300` | CTA principal, destaque e indicadores |
| `--lime-dark` | `#5FC500` | Estados e detalhes de contraste |
| `--lime-soft` | `#EFFFDA` | Fundos suaves e chips positivos |
| `--ice` | `#F4F8FB` | Fundos de seção |
| `--white` | `#FFFFFF` | Cartões e fundo principal |
| `--ink` | `#0A1D35` | Texto principal |
| `--muted` | `#5E6F82` | Texto secundário |
| `--line` | `#DBE5EC` | Bordas e divisórias |

Sombra principal:

```css
box-shadow: 0 30px 80px rgba(6, 22, 45, 0.13);
```

### 5.4 Direção visual

- Estética fintech premium, clara e confiável.
- Muito espaço em branco.
- Azul-marinho transmite segurança; verde-limão concentra ação e progresso.
- Cards brancos com bordas frias e sombras suaves.
- Gradientes apenas como luz ambiental, nunca como arco-íris ou efeito chamativo excessivo.
- O produto é representado por um mockup de livro digital construído em CSS, com a logo oficial.
- Evitar aparência de “página de golpe”, excesso de selos, contadores falsos, urgência inventada ou promessas de aprovação.

### 5.5 Grid, largura e espaçamento

- Container principal: máximo de 1180px.
- Containers concentrados: máximo de 1040px.
- Padding lateral desktop: 24px.
- Padding lateral mobile: 18px.
- Espaçamento vertical padrão de seção: 112px desktop e 80px mobile.
- Hero desktop: 150px no topo e 90px na base.
- Hero mobile: 112px no topo e 52px na base.
- Grid hero desktop: colunas 1.05fr / 0.95fr, gap de 56px.
- Breakpoint tablet: 980px.
- Breakpoint mobile: 720px.

### 5.6 Bordas e componentes

- Botão principal: altura mínima 58px, raio 16px, padding horizontal 26px, peso 800.
- Botão pequeno: altura mínima 44px, raio 12px.
- Cards de benefícios: raio 24px.
- Cards grandes: raio de 26px a 34px.
- Caixa de preço: raio 25px.
- Pills e etiquetas: raio 999px.
- Botões devem subir 2px no hover; a seta avança 4px.
- CTA principal usa verde `#75E300` com texto azul `#06162D`.

### 5.7 Responsividade

Em até 980px:

- O menu de navegação some.
- O hero passa para uma coluna.
- Texto e CTAs do hero ficam centralizados.
- Conteúdo e FAQ passam para uma coluna.
- A oferta passa para uma coluna.

Em até 720px:

- O botão do cabeçalho some.
- O CTA fixo inferior aparece.
- Cards, passos e blocos “para quem é” passam para uma coluna.
- Animações laterais são reduzidas para 30px.
- O mockup do produto é reduzido para 82% e mantém o centro visual.
- O corpo recebe 72px de espaço inferior para não ficar escondido pelo CTA fixo.

### 5.8 Movimento e microinterações

Preservar estes comportamentos:

- Barra verde de progresso no topo durante a rolagem.
- Elementos entram ao aparecer na tela com `IntersectionObserver`, threshold 0.14.
- Entrada padrão: opacidade 0, blur 9px, deslocamento vertical 46px e escala 0.97.
- Duração da entrada: 720ms, curva `cubic-bezier(.2,.8,.2,1)`.
- Seções alternam entrada pela esquerda e direita: 78px no desktop e 30px no mobile.
- Cards flutuantes do hero balançam em direções opostas.
- Balão 1: 3.2s, amplitude aproximada de 28px.
- Balão 2: 3.8s, atraso de -1.4s, amplitude aproximada de 26px.
- Mockup do produto acompanha suavemente o scroll: fator 0.14 no desktop, limite 95px; fator 0.055 no mobile, limite 32px.
- FAQ abre e fecha com transição de 280ms.
- Respeitar `prefers-reduced-motion: reduce` e desativar movimentos para quem solicita redução de animações.

## 6. Arquitetura da página

A ordem das seções deve permanecer:

1. Cabeçalho com logo, navegação e CTA.
2. Hero com dor principal, explicação, CTAs, selos de confiança e mockup do produto.
3. Problema: o banco observa mais do que a última fatura.
4. Três benefícios: entender, ajustar e sair da tentativa e erro.
5. Reenquadramento: perfil de crédito como conjunto de sinais.
6. Conteúdo do material e temas das missões.
7. Como funciona: compra, recebimento e execução.
8. Para quem é e para quem não é.
9. Transparência: sem promessa milagrosa.
10. Oferta de R$ 39,90.
11. Perguntas frequentes.
12. CTA final.
13. Rodapé legal.
14. CTA fixo no mobile.

## 7. Regras de copy e conformidade

Mensagem central:

> Um plano de 10 missões práticas para ajudar a pessoa a entender fatores que podem influenciar seu perfil de crédito e se preparar melhor para futuras análises.

Pode usar:

- “Fortalecer seu perfil de crédito.”
- “Melhorar suas chances em futuras análises.”
- “Entender o que pode influenciar a análise.”
- “Organizar hábitos e relacionamento bancário.”
- “Ações práticas, sem fórmula milagrosa.”

Não usar:

- “Limite garantido.”
- “Aprovação garantida.”
- “Aumente seu limite em X dias.”
- “Método secreto dos bancos.”
- Depoimentos, números ou resultados inventados.
- Escassez ou cronômetro falso.

Aviso legal obrigatório no rodapé:

> Material de caráter educativo. Não somos instituição financeira, correspondente bancário ou consultoria de crédito. Não garantimos aumento de limite, aprovação de cartão, empréstimo ou financiamento.

## 8. Acessibilidade

- Documento em português do Brasil: `<html lang="pt-BR">`.
- Todos os botões e links precisam ser acessíveis por teclado.
- FAQ deve manter `aria-expanded` e `aria-controls`.
- Imagens informativas precisam de texto alternativo; imagens decorativas usam `alt=""`.
- Manter contraste forte entre azul-marinho, branco e verde.
- Preservar o suporte a redução de movimento.
- Área de toque mínima recomendada: 44px.

## 9. SEO e metadados

Título atual:

```text
Missão Mais Limite | 10 missões para fortalecer seu perfil de crédito
```

Descrição atual:

```text
Um PDF prático com 10 missões para entender os fatores que influenciam seu perfil de crédito e agir com mais clareza.
```

Antes da publicação final, adicionar quando a plataforma permitir:

- URL canônica.
- Open Graph com título, descrição e imagem 1200×630.
- Favicon usando a logo oficial.
- Política de Privacidade, Termos de Uso e contato do responsável.

## 10. Checklist de publicação

- [ ] Geist Sans carregada corretamente.
- [ ] Georgia Italic usada apenas no destaque do H1.
- [ ] Logo sem distorção ou recorte incorreto.
- [ ] Preço confirmado em R$ 39,90.
- [ ] Link real do checkout conectado.
- [ ] Entrega do PDF testada.
- [ ] CTAs testados no desktop e celular.
- [ ] FAQ funcionando.
- [ ] CTA fixo mobile sem cobrir conteúdo.
- [ ] Animações funcionando e respeitando redução de movimento.
- [ ] Sem promessas de resultado garantido.
- [ ] Aviso legal presente no rodapé.
- [ ] Política de Privacidade e Termos adicionados.
- [ ] Pixel/Analytics configurados somente com consentimento e política adequada.
- [ ] Página revisada em 360px, 390px, 768px, 1024px e 1440px.

## 11. Critério de aceite visual

A implementação está correta quando:

- A primeira dobra é clara, premium e predominantemente branca/azul-marinho.
- O verde-limão aparece como cor de ação, sem dominar o fundo.
- O H1 usa Geist Sans e apenas o segundo trecho usa Georgia em itálico.
- O mockup do produto permanece ao lado do texto no desktop e abaixo dele no mobile.
- As seções têm bastante respiro e não parecem espremidas.
- Os dois cards flutuantes balançam com ritmos e direções diferentes.
- As seções entram alternadamente pelas laterais durante a rolagem.
- A página continua legível e funcional sem animações.

## 12. Fonte de verdade

Em caso de dúvida, a prioridade é:

1. `app/page.tsx` para conteúdo e estrutura.
2. `app/globals.css` para o visual, responsividade e animações.
3. `app/layout.tsx` para as fontes e metadados.
4. `public/logo-missao.webp` para a identidade da marca.

Não reconstruir a página a partir de screenshots quando o código deste pacote estiver disponível.
