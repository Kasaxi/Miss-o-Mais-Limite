# Missão Mais Limite

Landing page do material **Missão Mais Limite**, construída em Next.js 16 sobre
[vinext](https://github.com/cloudflare/vinext) (Vite + Cloudflare Workers).

A identidade visual, as regras de copy e os critérios de aceite estão em
[`GUIA-COMPLETO-E-DESIGN-SYSTEM.md`](./GUIA-COMPLETO-E-DESIGN-SYSTEM.md). Em caso
de dúvida sobre aparência ou texto, esse guia é a fonte de verdade.

## Como rodar

Requisito: **Node.js 22.13 ou superior** (`node -v` para conferir). O arquivo
`.nvmrc` fixa a versão para quem usa nvm.

```bash
npm install
npm run dev
```

Abra <http://localhost:5173>. Funciona em Linux, macOS e Windows.

Para gerar a versão de produção e validar o artefato:

```bash
npm run build
```

Na primeira execução o terminal mostra um erro `Request was cancelled` com stack
trace do undici, logo antes da URL do servidor. Não é falha: é o Miniflare
avisando que não conseguiu buscar o objeto `Request.cf` real e usou um
placeholder. A página sobe normalmente.

## Configuração

O checkout de produção já está conectado em `app/page.tsx`, então a página
funciona sem nenhuma configuração. As variáveis abaixo são opcionais e lidas em
**tempo de build** — ao mudá-las, refaça o build.

| Variável | Para quê |
| --- | --- |
| `NEXT_PUBLIC_CHECKOUT_URL` | Aponta o botão da oferta para outro checkout (um de teste, por exemplo). |
| `NEXT_PUBLIC_SITE_URL` | Domínio publicado, usado na URL canônica e na imagem de Open Graph. **Na Vercel não precisa definir**: o domínio de produção do projeto é detectado sozinho no build. Preencha só quando houver domínio próprio — ele tem prioridade. Fora da Vercel e sem essa variável, a canônica não é emitida e o preview do link não monta no WhatsApp e nas redes. |

Localmente, copie `.env.example` para `.env.local` e preencha. Na hospedagem,
defina as duas nas variáveis de ambiente de build.

## Publicar na Vercel

O projeto roda em dois alvos. O padrão é o runtime original em
Vite + Cloudflare Workers (`npm run build`), e a Vercel usa o Next.js
convencional. O `vercel.json` já força o caminho certo:

```json
{ "framework": "nextjs", "buildCommand": "next build" }
```

Sem ele a Vercel executaria o `build` do `package.json`, que gera um Worker da
Cloudflare em `dist/` — a Vercel não saberia o que fazer com essa saída.

Importar o repositório é suficiente: não há variável de ambiente obrigatória. O
checkout já está no código e o domínio é resolvido no build a partir de
`VERCEL_PROJECT_PRODUCTION_URL`, o domínio de produção que a própria Vercel
gera, então a URL canônica e a imagem de Open Graph saem absolutas já no
primeiro deploy.

Quando registrar um domínio próprio, aponte-o na Vercel e defina
`NEXT_PUBLIC_SITE_URL` com ele — essa variável tem prioridade sobre o domínio
gerado. Sem isso a canônica continuaria apontando para o endereço `.vercel.app`,
concorrendo com o domínio novo nos buscadores.

O `tsconfig.json` exclui `worker/`, `db/`, `examples/`, `build/` e
`vite.config.ts` da checagem de tipos. Esses arquivos pertencem ao runtime da
Cloudflare, dependem de tipos que só existem lá (`cloudflare:workers`,
`D1Database`, `Fetcher`) e a landing page não usa nenhum deles — sem a exclusão
o `next build` falha na checagem de tipos mesmo com a página compilando.

## Pixel da Meta

O conjunto de dados `1098306936195713` está no código, então funciona sem
configuração. O que já dispara:

| Evento | Onde | Observação |
| --- | --- | --- |
| `PageView` | Todas as páginas | Vai no código base, em `app/layout.tsx`. |
| `ViewContent` | Landing page | No carregamento, com `value: 39.90` e `currency: BRL`. |
| `InitiateCheckout` | Landing page | Em qualquer clique que leve ao checkout. Todos passam pelo componente `CheckoutLink`, então nenhum botão novo fica de fora por esquecimento. |
| `Purchase` | `/obrigado` | Ver abaixo. |

Toda chamada passa por `rastrear()` em `app/meta-pixel.ts`, que não faz nada se
o `fbq` não existir. Bloqueador de anúncio, modo anônimo e recusa de cookies
impedem o script de carregar — a página nunca pode depender dele.

### Purchase — quem dispara

**Hoje quem dispara é a SyncPay**, pelo recurso "Pixels de conversão" do painel
dela. Só pode existir uma fonte de `Purchase`: se duas dispararem sem o mesmo
`event_id`, a Meta conta duas vendas por compra, o custo por venda no relatório
aparece pela metade e a campanha acaba escalada em cima de um número falso.

Por isso as outras duas fontes existem no código mas vêm **desligadas**:

| Fonte | Como ligar | Quando |
| --- | --- | --- |
| SyncPay (painel) | já ativa | Padrão atual. |
| `/obrigado` | `NEXT_PUBLIC_META_PURCHASE_ON_THANK_YOU=true` | Só se confirmar que a SyncPay não envia o Purchase. |
| `/api/syncpay` | `SYNCPAY_WEBHOOK_SECRET` + `META_CAPI_ACCESS_TOKEN` | Só se a SyncPay não cobrir quem paga o Pix e fecha o navegador. |

Antes de mudar qualquer coisa aqui, confira em **Gerenciador de Eventos →
Testar eventos** quantos `Purchase` chegam por compra. Um é o certo.

### A página /obrigado

Continua servindo como destino do redirecionamento após o pagamento — configure
no painel da SyncPay. Ela explica que o PDF vai por e-mail e mostra o código da
compra quando a URL traz o identificador da transação (aceita `idTransaction`,
`id_transaction`, `transactionId`, `transaction_id` ou `id`). Sai com `noindex`.

### O endpoint /api/syncpay

Recebe o webhook da SyncPay e envia o `Purchase` pela API de Conversões, do
servidor. A vantagem sobre a página de obrigado é registrar toda compra
confirmada, mesmo de quem não volta ao site.

URL para configurar no painel:
`https://SEU-DOMINIO/api/syncpay?secret=<SYNCPAY_WEBHOOK_SECRET>`

Sem o segredo o endpoint responde 401, e sem a variável configurada ele responde
503 em vez de aceitar qualquer POST. Isso não é excesso de zelo: uma URL de
webhook aberta deixa qualquer um postar compras falsas e envenenar a otimização
da campanha.

O identificador da transação vira o `event_id`, então repetições do webhook não
viram vendas a mais. E-mail, telefone, nome e CPF do comprador vão com hash
SHA-256, como a Meta exige — texto puro é rejeitado e expõe você na LGPD.

Um cuidado com o status: no payload da SyncPay o campo `status` vem como
`success` **junto** de `status_transaction: WAITING_FOR_APPROVAL`, ou seja,
`success` significa "a requisição deu certo", não "o pagamento caiu". O endpoint
lê `status_transaction` primeiro e trata `success` como não-pago. Confira num
webhook real e ajuste `SYNCPAY_PAID_STATUSES` se necessário.

Este endpoint só funciona no runtime da Vercel. No runtime Cloudflare em
desenvolvimento as variáveis de servidor não chegam ao worker, e o endpoint
responde 503.

### Variáveis

| Variável | Para quê |
| --- | --- |
| `NEXT_PUBLIC_META_PIXEL_ID` | Aponta para outro conjunto de dados. String vazia desliga o rastreamento — útil em ambiente de teste. |
| `NEXT_PUBLIC_META_DOMAIN_VERIFICATION` | Código de verificação de domínio da Meta. Precisa ser exatamente o código que a Meta gerou para o domínio. Sem ele não dá para configurar a priorização de eventos, e os eventos de iPhone chegam incompletos. |
| `NEXT_PUBLIC_META_PURCHASE_ON_THANK_YOU` | `true` liga o Purchase em `/obrigado`. Ver a tabela acima antes. |
| `META_CAPI_ACCESS_TOKEN` | Token da API de Conversões. **Sem prefixo NEXT_PUBLIC_** — com ele o token iria para o navegador. |
| `SYNCPAY_WEBHOOK_SECRET` | Protege `/api/syncpay`. |
| `SYNCPAY_PAID_STATUSES` | Sobrescreve quais status contam como pago, separados por vírgula. |
| `META_CAPI_TEST_EVENT_CODE` | Enquanto preenchido, os eventos aparecem só em "Testar eventos". |

### Consentimento

A página **não** tem banner de consentimento, então o pixel dispara para todo
visitante. Rastreamento publicitário sob a LGPD depende de base legal, e o
checklist do guia de design pede pixel "somente com consentimento e política
adequada". Antes de escalar investimento, vale publicar a Política de
Privacidade descrevendo a coleta e decidir se o banner entra.

## Fontes

Os arquivos `.woff2` do Geist ficam versionados em `.vinext/fonts/`, junto de um
`style.css.template` sem caminho de máquina. O script
`scripts/fix-font-cache.mjs` roda automaticamente antes de `dev` e `build` e
gera o `style.css` com o caminho absoluto desta máquina — que é ignorado pelo
Git. Sem essa etapa o Geist dá 404 e a página cai para Arial.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento. |
| `npm run build` | Build de produção do runtime Cloudflare + validação do artefato. Multiplataforma. |
| `npx next build` | Build de produção do Next.js convencional. É o que a Vercel roda. |
| `npm start` | Serve o build de produção. |
| `npm test` | Build + verificação do HTML renderizado. |
| `npm run lint` | ESLint. |
| `npm run build:sites` | Mesmo build, pelo wrapper shell original (só Linux). |
| `npm run install:ci` | Instalação travada no lockfile. Exige Linux (`flock`, GNU `timeout`, `sha256sum`). |

`install:ci` e `build:sites` são específicos do runtime original em Linux. Em
macOS e Windows use `npm install` e `npm run build`.

## Sites Lifecycle

The Sites lifecycle CLI runs the locked dependency install before returning this checkout. Edit the source under `app/`, then checkpoint when a coherent milestone is ready to inspect or share. The remote Sites builder runs `npm run build` against the pushed commit. Do not repeat install or build as a normal pre-checkpoint step.

This starter does not use `wrangler.jsonc`.

`install:ci` is intentionally a single, non-retrying `npm ci`. It refuses a concurrent install for the same project, consumes a matching image-seeded npm cache with `--prefer-offline` while retaining registry fallback for a missing cache object, otherwise downloads and verifies the complete vinext tarball recorded in `package-lock.json`, limits npm to one socket, and terminates a stalled install. `build` applies a short timeout and then validates the Sites artifact. These helpers target Linux and use GNU `timeout`; they are not native macOS scripts.

Scripts that need writable project-scoped home, npm, XDG, and temporary paths use `scripts/sites-env.sh`. The `dev` and `start` scripts honor the caller's runtime environment and keep Wrangler logs inside the checkout. The generated `.sites-runtime/` directory is disposable and ignored by Git.

## Included Shape

- edit site code under `app/`
- `app/chatgpt-auth.ts` provides optional dispatch-owned ChatGPT sign-in helpers
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/index.ts` reads the D1 binding from the Cloudflare Worker environment
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from
`oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Diagnostic Commands

- `npm run install:ci`: perform the one bounded lockfile install
- `npm run dev`: start the Vite/Vinext development server
- `npm run build`: build and validate the deployable Sites artifact
- `npm run start`: start the built Vinext application
- `npm test`: build, validate, and verify the rendered development-preview metadata
- `npm run validate:artifact`: recheck an existing artifact's manifest and ESM `default.fetch` export
- `npm run db:generate`: generate Drizzle migrations after schema changes

Use build and validation commands for targeted diagnosis after a remote failure, not as part of the normal checkpoint path.

The timeout defaults can be overridden for a controlled canary with `SITES_INSTALL_TIMEOUT`, `SITES_INSTALL_KILL_AFTER`, `SITES_BUILD_TIMEOUT`, and `SITES_BUILD_KILL_AFTER`. A timeout fails the command; the helpers never retry an unchanged install or build.

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
