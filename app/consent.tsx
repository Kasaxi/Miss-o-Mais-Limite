"use client";

/**
 * Consentimento de cookies e o portão do Pixel da Meta.
 *
 * Sob a LGPD, rastreamento publicitário depende de consentimento, e
 * consentimento tem que ser um ato afirmativo: banner que só informa, ou que
 * carrega o pixel antes do clique, não vale. Por isso o <Script> do pixel só é
 * montado depois do "aceito" — antes disso o fbq nem existe, e o `rastrear()`
 * de `meta-pixel.ts` vira uma função vazia.
 *
 * Recusar é tão fácil quanto aceitar, na mesma tela e com o mesmo peso visual,
 * porque a ANPD trata opção de recusa escondida como consentimento inválido.
 */

import Link from "next/link";
import Script from "next/script";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { metaPixelId } from "./meta-pixel";

const CHAVE = "mml-consentimento";

type Decisao = "aceito" | "recusado";
type Estado = Decisao | "pendente" | "carregando";

type ContextoDeConsentimento = {
  /** true só depois do aceite explícito. */
  aceito: boolean;
  decidir: (decisao: Decisao) => void;
  reabrir: () => void;
};

const Contexto = createContext<ContextoDeConsentimento>({
  aceito: false,
  decidir: () => {},
  reabrir: () => {},
});

export const useConsentimento = () => useContext(Contexto);

/**
 * A decisão mora no localStorage, que é um estado externo ao React. Ler isso com
 * useState + useEffect renderizaria o banner por um instante para quem já
 * decidiu, e ainda dispararia render em cascata. `useSyncExternalStore` existe
 * exatamente para este caso: entrega o valor do servidor na hidratação e troca
 * pelo valor real logo depois, sem divergência.
 */
const ouvintes = new Set<() => void>();

function notificar() {
  for (const ouvinte of ouvintes) ouvinte();
}

function assinar(aoMudar: () => void) {
  ouvintes.add(aoMudar);
  // Mantém as abas abertas em sincronia quando a escolha muda em uma delas.
  window.addEventListener("storage", aoMudar);
  return () => {
    ouvintes.delete(aoMudar);
    window.removeEventListener("storage", aoMudar);
  };
}

function lerDecisaoSalva(): Estado {
  try {
    const salvo = window.localStorage.getItem(CHAVE);
    if (salvo === "aceito" || salvo === "recusado") return salvo;
  } catch {
    // Navegador com armazenamento bloqueado: trata como ainda não decidido.
  }
  return "pendente";
}

const lerNoServidor = (): Estado => "carregando";

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const estado = useSyncExternalStore(assinar, lerDecisaoSalva, lerNoServidor);

  const decidir = useCallback((decisao: Decisao) => {
    try {
      window.localStorage.setItem(CHAVE, decisao);
    } catch {
      // Sem armazenamento a escolha vale só para esta navegação.
    }
    notificar();
  }, []);

  const reabrir = useCallback(() => {
    try {
      window.localStorage.removeItem(CHAVE);
    } catch {
      // Ignorado.
    }
    notificar();
  }, []);

  const valor = useMemo(
    () => ({ aceito: estado === "aceito", decidir, reabrir }),
    [estado, decidir, reabrir],
  );

  const carregarPixel = estado === "aceito" && Boolean(metaPixelId);

  return (
    <Contexto.Provider value={valor}>
      {carregarPixel ? (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${metaPixelId}');
fbq('track', 'PageView');`}
          </Script>
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              alt=""
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
            />
          </noscript>
        </>
      ) : null}

      {children}

      {estado === "pendente" ? (
        <div className="consent" role="dialog" aria-label="Aviso de cookies">
          <div className="consent-copy">
            <strong>Este site usa cookies de publicidade.</strong>
            <p>
              Eles servem para medir o resultado dos nossos anúncios na Meta.
              Nada disso é necessário para você navegar ou comprar — recusar não
              muda nada na página. Detalhes na{" "}
              <Link href="/privacidade">Política de Privacidade</Link>.
            </p>
          </div>
          <div className="consent-actions">
            <button
              type="button"
              className="button button-small consent-refuse"
              onClick={() => decidir("recusado")}
            >
              Recusar
            </button>
            <button
              type="button"
              className="button button-small button-primary"
              onClick={() => decidir("aceito")}
            >
              Aceitar
            </button>
          </div>
        </div>
      ) : null}
    </Contexto.Provider>
  );
}

/** Link para rever a escolha, exigido pelo direito de revogar o consentimento. */
export function BotaoRevisarConsentimento({
  className,
}: {
  className?: string;
}) {
  const { reabrir } = useConsentimento();
  return (
    <button type="button" className={className} onClick={reabrir}>
      Preferências de cookies
    </button>
  );
}
