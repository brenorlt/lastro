export type MailKind =
  | 'EMAIL_VERIFICATION'
  | 'ACCOUNT_ALREADY_EXISTS'
  | 'PASSWORD_RESET'
  | 'PASSWORD_CHANGED'
  | 'NOTIFICATION'
  | 'SUBSCRIPTION_EXPIRING_SOON'
  | 'SUBSCRIPTION_EXPIRED'
  | 'TRIAL_IMPORT_NUDGE'
  | 'TRIAL_CONNECTOR'
  | 'TRIAL_LAST_DAY'
  | 'PAYMENT_PENDING'
  | 'WINBACK_EXTEND'
  | 'WINBACK_PLANS';

/** Preços em centavos, para os e-mails que citam o plano (vêm da configuração de cobrança). */
export interface MailPrices {
  monthlyCents: number;
  annualCents: number;
}

/** Pagamento que ficou pendente (Pix, boleto ou cartão), para o lembrete. */
export interface MailPendingPayment {
  method: 'PIX' | 'BOLETO' | 'CARD';
  plan: 'MONTHLY' | 'ANNUAL';
  amountCents: number;
  /** Boleto ainda válido: link e vencimento. */
  boletoUrl?: string;
  boletoDueAt?: Date;
  /** Segundo lembrete (muda só o assunto). */
  reminder?: 'first' | 'second';
}

export interface MailParams {
  name?: string;
  link?: string;
  title?: string;
  text?: string;
  days?: number;
  prices?: MailPrices;
  payment?: MailPendingPayment;
}

/** Anexo inline (referenciado no HTML via `cid:contentId`), ex.: o logo no cabeçalho. */
export interface MailAttachment {
  filename: string;
  contentType: string;
  contentId: string;
  /** Conteúdo em base64. */
  content: string;
}

export interface MailMessage {
  kind: MailKind;
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Link de ação contido no e-mail (só é logado em development/test). */
  link?: string;
  attachments?: MailAttachment[];
}

/** Transporte de e-mail injetável (token MAIL_TRANSPORT). */
export interface MailTransport {
  send(message: MailMessage): Promise<void>;
}

export const MAIL_TRANSPORT = Symbol('MAIL_TRANSPORT');
