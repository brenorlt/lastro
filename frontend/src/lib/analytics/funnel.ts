/**
 * Topo do funil, contado pelo próprio Lastro e de forma anônima: visita à landing, tela de cadastro,
 * cadastro iniciado e concluído. Vai só o passo e a origem (utm_source ou o site que indicou); sem
 * cookie, sem identificador de visitante e sem nada do que foi digitado. Por isso não depende do
 * aviso de cookies, ao contrário do Google Analytics. O resto do funil sai do banco, no painel admin.
 */

export type FunnelEventName = "LANDING_VIEW" | "SIGNUP_VIEW" | "SIGNUP_START" | "SIGNUP";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";
const SOURCE_KEY = "lastro_funnel_source";
const SENT_KEY_PREFIX = "lastro_funnel_sent:";
const MEMBER_KEY = "lastro_funnel_member";
export const DIRECT_SOURCE = "direto";

/** Passos que medem quem ainda não tem conta. O cadastro concluído (SIGNUP) conta sempre. */
const PROSPECT_STEPS: ReadonlySet<FunnelEventName> = new Set(["LANDING_VIEW", "SIGNUP_VIEW", "SIGNUP_START"]);
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i;

function session(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Origem da visita, decidida na primeira página da aba e lembrada até ela fechar, para o cadastro
 * minutos depois herdar a origem da landing: `?utm_source=` (ou `?ref=`), senão o host de quem
 * indicou, senão "direto". Navegação dentro do próprio site não conta como origem.
 */
export function funnelSource(): string {
  const storage = session();
  const saved = storage?.getItem(SOURCE_KEY);
  if (saved) return saved;

  const params = new URLSearchParams(window.location.search);
  let source = params.get("utm_source") || params.get("ref") || "";
  if (!source && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) source = host;
    } catch {
      // Referrer malformado: segue como "direto".
    }
  }
  const value = source.trim().toLowerCase().slice(0, 200) || DIRECT_SOURCE;
  storage?.setItem(SOURCE_KEY, value);
  return value;
}

/**
 * Marca este navegador como de alguém que já tem conta (chamado ao abrir uma sessão). Daí em diante
 * as visitas dele à landing e ao cadastro não contam: o dono entrando pelo site para ir ao painel,
 * ou um usuário voltando, não são gente nova chegando. Fica só a marca, sem id de ninguém.
 */
export function markFunnelMember() {
  try {
    window.localStorage.setItem(MEMBER_KEY, "1");
  } catch {
    // Sem localStorage: a visita segue contando.
  }
}

/** Quem não é visitante novo: navegador com conta, robô que roda JS ou navegador automatizado. */
function isNotProspect(): boolean {
  if (navigator.webdriver || BOT_UA.test(navigator.userAgent)) return true;
  try {
    return window.localStorage.getItem(MEMBER_KEY) === "1";
  } catch {
    return false;
  }
}

/** Conta o passo uma vez por aba (recarregar a página não infla o número). Falhas são ignoradas. */
export function trackFunnel(name: FunnelEventName) {
  if (typeof window === "undefined") return;
  if (PROSPECT_STEPS.has(name) && isNotProspect()) return;
  const storage = session();
  const sentKey = `${SENT_KEY_PREFIX}${name}`;
  if (storage?.getItem(sentKey)) return;
  storage?.setItem(sentKey, "1");

  const body = JSON.stringify({ name, source: funnelSource() });
  // keepalive: o cadastro concluído troca de página logo em seguida, e o envio não pode morrer junto.
  void fetch(`${API_URL}/funnel/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
    credentials: "omit",
  }).catch(() => undefined);
}
