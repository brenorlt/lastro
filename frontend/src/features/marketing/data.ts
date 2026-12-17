import type { LucideIcon } from "lucide-react";
import { Ban, Fingerprint, Landmark, Lock, ShieldCheck, Trash2 } from "lucide-react";

/** Igual a BILLING_TRIAL_DAYS do backend: todo cadastro começa em teste grátis, sem cartão. */
export const TRIAL_DAYS = 7;

/** Texto dos CTAs principais: a oferta no próprio botão, não só numa legenda. */
export const SIGNUP_CTA = `Testar grátis por ${TRIAL_DAYS} dias`;

/** Preço do plano Mensal (espelha BILLING_PLAN_PRICE_CENTS do backend). */
export const MONTHLY_PRICE = 25;

/** Preço do plano Anual (espelha BILLING_ANNUAL_PRICE_CENTS do backend): 12 meses de acesso. */
export const ANNUAL_PRICE = 175;

/** Limites do plano Grátis (espelham FREE_LIMITS do backend). */
export const FREE_LIMITS = { accounts: 2, cards: 1, importsPerMonth: 1, goals: 1 } as const;

function brl(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 });
}

/** "R$ 0,83": o preço mensal quebrado por dia, para ancorar o valor perto do botão. */
export const PRICE_PER_DAY = brl(MONTHLY_PRICE / 30);

/** "R$ 14,58": quanto o Anual sai por mês. */
export const ANNUAL_MONTHLY_EQUIVALENT = brl(ANNUAL_PRICE / 12);

/** 125: quanto o Anual economiza em reais sobre 12 meses do Mensal (R$ 300 − R$ 175). */
export const ANNUAL_SAVINGS = MONTHLY_PRICE * 12 - ANNUAL_PRICE;

/** 42: economia do Anual sobre 12 meses do Mensal, em %. */
export const ANNUAL_SAVINGS_PERCENT = Math.round((1 - ANNUAL_PRICE / (MONTHLY_PRICE * 12)) * 100);

export type PlanKey = "gratis" | "mensal" | "anual";

export interface Plan {
  key: PlanKey;
  name: string;
  tagline: string;
  /** Preço cobrado por período, em reais. */
  price: number;
  period: "mês" | "ano" | null;
  /** Linha logo abaixo do preço (equivalente mensal, "para sempre"…). */
  priceNote: string;
  featured?: boolean;
  /** Selo do cartão em destaque. */
  badge?: string;
  /** Economia em reais, logo acima do preço (só no plano em destaque). */
  savingsNote?: string;
  features: string[];
}

/** Tudo que o Mensal e o Anual liberam (os dois têm exatamente os mesmos recursos). */
const PAID_FEATURES = [
  "Contas, cartões, importações e metas sem limite",
  "Orçamento por categoria com alertas",
  "Reserva de emergência com acompanhamento",
  "Investimentos por classe, com rentabilidade",
  "Relatórios completos com exportação em CSV e PDF",
  "Projeções em três cenários",
  "Conector para Claude e Codex (MCP)",
];

/**
 * Os três planos da seção de preço. Nenhum recurso aqui deve existir sem correspondência
 * real no produto, e os limites do Grátis precisam bater com o backend (FREE_LIMITS).
 */
export const PLANS: Plan[] = [
  {
    key: "gratis",
    name: "Grátis",
    tagline: "O essencial para ver seu patrimônio.",
    price: 0,
    period: null,
    priceNote: "Para sempre, sem cartão.",
    features: [
      `Até ${FREE_LIMITS.accounts} contas e ${FREE_LIMITS.cards} cartão`,
      "Receitas, despesas e transferências lançadas à mão",
      `${FREE_LIMITS.importsPerMonth} importação de extrato OFX ou CSV por mês`,
      "Painel com visão do mês",
      "Patrimônio líquido com bens e dívidas",
      `${FREE_LIMITS.goals} meta`,
    ],
  },
  {
    key: "mensal",
    name: "Mensal",
    tagline: "Tudo liberado, mês a mês.",
    price: MONTHLY_PRICE,
    period: "mês",
    priceNote: `São ${PRICE_PER_DAY} por dia.`,
    features: PAID_FEATURES,
  },
  {
    key: "anual",
    name: "Anual",
    tagline: "Tudo liberado, pelo menor preço.",
    price: ANNUAL_PRICE,
    period: "ano",
    priceNote: `Equivale a ${ANNUAL_MONTHLY_EQUIVALENT} por mês.`,
    featured: true,
    badge: "Menor preço por mês",
    savingsNote: `Economize R$ ${ANNUAL_SAVINGS} por ano`,
    features: PAID_FEATURES,
  },
];

/** Garantias abaixo dos cartões de preço: frases que o site já usa no FAQ e na seção de preço. */
export const PRICING_GUARANTEES = [
  "Pix, boleto ou cartão",
  "Sem fidelidade",
  "Seus dados ficam guardados se você voltar ao Grátis",
] as const;

/**
 * Valores do painel de demonstração (fictícios), usados no mockup do hero, no bento e nos
 * cartões da conta do patrimônio. Ativos − passivos = patrimônio líquido, sempre fechando.
 */
export const DEMO_NET_WORTH = { assets: 271900.42, liabilities: 43150, netWorth: 228750.42 } as const;

/** Bancos da faixa "importe o extrato de": só os logos leves de /public/banks (os de 20–90 KB ficam de fora). */
export const STRIP_BANKS = [
  { id: "nubank", name: "Nubank" },
  { id: "itau", name: "Itaú" },
  { id: "banco-do-brasil", name: "Banco do Brasil" },
  { id: "bradesco", name: "Bradesco" },
  { id: "caixa", name: "Caixa" },
  { id: "santander", name: "Santander" },
  { id: "inter", name: "Inter" },
  { id: "c6", name: "C6 Bank" },
  { id: "btg", name: "BTG Pactual" },
  { id: "xp", name: "XP" },
  { id: "picpay", name: "PicPay" },
  { id: "mercado-pago", name: "Mercado Pago" },
  { id: "pagbank", name: "PagBank" },
  { id: "neon", name: "Neon" },
  { id: "sicoob", name: "Sicoob" },
  { id: "sicredi", name: "Sicredi" },
] as const;

/**
 * Conversa de exemplo da seção de IA. Cada cena usa uma ferramenta que existe no conector
 * (backend/src/modules/connect/mcp-tools.ts) e valores coerentes com as outras prévias da página.
 */
export interface AiChatScene {
  chip: string;
  question: string;
  tool: string;
  answer: string;
}

export const AI_CHAT_SCENES: AiChatScene[] = [
  {
    chip: "Gastos do mês",
    question: "Quanto gastei com delivery este mês?",
    tool: "buscar_lancamentos",
    answer: "R$ 416,30 em 11 pedidos. O maior foi R$ 68,90 no iFood, no dia 14.",
  },
  {
    chip: "Lançar despesa",
    question: "Lança R$ 48,90 de iFood no cartão Nubank",
    tool: "criar_lancamento",
    answer: "Feito: despesa de R$ 48,90 em Delivery, na fatura que fecha dia 28.",
  },
  {
    chip: "Ritmo da meta",
    question: "Estou no ritmo da meta da viagem?",
    tool: "ver_metas",
    answer: "Está. Você já tem R$ 9.680 de R$ 18.000. Guardando R$ 640 por mês, chega lá em dez/2027.",
  },
];

/** Apps de IA com guia e teste reais (páginas /conectar-claude e /conectar-codex). Não adicione sem testar. */
export const AI_CLIENTS = [
  { name: "Claude", where: "web, desktop e celular" },
  { name: "Codex", where: "terminal, IDE e app" },
] as const;

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Dúvidas reais de quem decide se entrega os dados financeiros: preço, teste, segurança,
 * cancelamento e importação. Cada resposta descreve o que o código faz hoje (nada de roadmap).
 */
export const FAQS: FaqItem[] = [
  {
    question: "Quanto custa o Lastro?",
    answer: `Há três planos. O Grátis custa R$ 0 para sempre, com até ${FREE_LIMITS.accounts} contas, ${FREE_LIMITS.cards} cartão, ${FREE_LIMITS.importsPerMonth} importação por mês e ${FREE_LIMITS.goals} meta. O Mensal sai por R$ ${MONTHLY_PRICE}/mês e o Anual por R$ ${ANNUAL_PRICE}/ano (${ANNUAL_MONTHLY_EQUIVALENT} por mês, uma economia de R$ ${ANNUAL_SAVINGS} por ano), os dois com tudo liberado. Você paga por Pix, boleto ou cartão: cada pagamento à vista libera um mês ou um ano, e no cartão também dá para assinar com renovação automática.`,
  },
  {
    question: "Como funciona o teste grátis?",
    answer: `Ao criar a conta você usa todos os recursos por ${TRIAL_DAYS} dias, sem cadastrar cartão de crédito. Perto do fim, avisamos por e-mail. Se não assinar, nada é cobrado: a conta passa para o plano Grátis e seus dados continuam guardados. Nada do que você cadastrou é apagado, e os recursos pagos (orçamento, reserva, investimentos, relatórios e projeções) voltam quando você assinar.`,
  },
  {
    question: "Meus dados financeiros estão seguros?",
    answer:
      "Toda a comunicação com o Lastro é criptografada (HTTPS). Sua senha é guardada só como hash argon2id, nunca em texto. Você vê e encerra cada sessão aberta em Perfil › Segurança, e senhas erradas em sequência bloqueiam o acesso por um tempo. Não vendemos seus dados. Contamos visitas e cadastros de forma anônima, sem cookies; o resto da medição de uso só acontece se você aceitar os cookies de análise, sem enviar valores nem descrições.",
  },
  {
    question: "Vocês têm acesso à minha conta bancária?",
    answer:
      "Não. O Lastro não se conecta ao seu banco e nunca pede a senha dele. Você registra os lançamentos ou importa o extrato que baixa no app do banco. O arquivo é lido para montar a prévia e descartado; só ficam guardados os lançamentos que você revisa e confirma.",
  },
  {
    question: "Posso cancelar quando quiser?",
    answer:
      "Sim, sem fidelidade nem multa. Pagamentos por Pix, boleto ou cartão à vista não renovam sozinhos. A renovação automática no cartão você cancela em Assinatura, e o acesso segue até o fim do período já pago; depois, a conta volta para o plano Grátis. Se quiser sair de vez, exclua a conta em Perfil: os dados financeiros são apagados na hora, de forma definitiva.",
  },
  {
    question: "Dá para importar direto do banco, da B3 ou do Open Finance?",
    answer:
      "Ainda não. Hoje a importação é por arquivo: o extrato da conta ou a fatura do cartão em OFX ou CSV, que todo banco grande oferece no app ou no internet banking. O Lastro sugere a categoria de cada linha, aponta possíveis duplicatas e nunca importa a mesma linha duas vezes. Investimentos você registra à mão: aplicações, resgates e o valor atual.",
  },
  {
    question: "Vou ter que digitar todos os meus gastos?",
    answer:
      "Não. Importe o extrato ou a fatura em OFX ou CSV e revise antes de confirmar. Os lançamentos recorrentes e parcelados se repetem sozinhos, e o resto você lança em segundos, pelo app ou pelo Claude e pelo Codex.",
  },
  {
    question: "Dá para usar o Lastro pelo Claude ou por outra IA?",
    answer:
      "Sim, pelo Claude (web, desktop e celular) e pelo Codex, da OpenAI, com o conector do Lastro (protocolo MCP). Você autoriza o acesso uma vez e desconecta quando quiser em Perfil › Apps conectados. Pela conversa, a IA consulta saldos, lançamentos, orçamentos, metas e patrimônio, registra e edita lançamentos e guarda dinheiro nas metas, mas nunca exclui nada, não vê sua senha e não movimenta dinheiro de verdade. Do lado da IA, valem as regras do seu plano no Claude ou na OpenAI.",
  },
  {
    question: "O Lastro promete algum rendimento nos meus investimentos?",
    answer:
      "Não. O Lastro organiza os investimentos que você já tem, com os valores e a rentabilidade que você informa. Não somos corretora, gestora nem consultoria, e não fazemos recomendação de investimento.",
  },
];

export interface SecurityPoint {
  icon: LucideIcon;
  title: string;
  description: string;
}

/**
 * Só o que o produto faz de fato (conferido no backend). Não cite certificações, auditorias
 * nem criptografia em repouso: nada disso é controlado ou comprovado pelo código.
 */
export const SECURITY_POINTS: SecurityPoint[] = [
  {
    icon: Landmark,
    title: "Sem senha do banco",
    description:
      "O Lastro não se conecta ao seu banco. O extrato que você importa é lido, vira prévia e é descartado; só ficam os lançamentos que você confirma.",
  },
  {
    icon: Lock,
    title: "Conexão criptografada",
    description: "Toda troca de dados entre você e o Lastro passa por HTTPS.",
  },
  {
    icon: ShieldCheck,
    title: "Senha nunca em texto",
    description: "Sua senha do Lastro é guardada só como hash argon2id. Nem a nossa equipe consegue lê-la.",
  },
  {
    icon: Fingerprint,
    title: "Sessões sob seu controle",
    description:
      "Veja cada dispositivo conectado e encerre qualquer sessão em Perfil › Segurança. Senhas erradas em sequência bloqueiam o acesso por um tempo.",
  },
  {
    icon: Ban,
    title: "Seus dados não estão à venda",
    description:
      "Não vendemos seus dados. O Google Analytics só carrega se você aceitar, e nunca recebe valores, descrições, nome ou e-mail.",
  },
  {
    icon: Trash2,
    title: "Excluir é excluir",
    description:
      "Ao excluir a conta, seus dados financeiros, sessões e registros de segurança são apagados na hora, de forma definitiva.",
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  /** Ex.: "Analista, São Paulo". Opcional. */
  detail?: string;
}

/**
 * Depoimentos REAIS, com autorização por escrito de quem falou. A seção só aparece quando esta
 * lista tem itens: vazia, nada é renderizado. Nunca invente, adapte ou "melhore" um depoimento.
 */
export const TESTIMONIALS: Testimonial[] = [];
