import { LASTRO_LOGO_CONTENT_ID } from './mail-logo.js';
import type { MailKind, MailParams, MailPrices } from './mail.types.js';

interface Rendered {
  subject: string;
  text: string;
  html: string;
}

// Paleta e tipografia espelham as tokens de marca do frontend
// (frontend/src/app/globals.css: --ink, --ink-2, --ink-3, --canvas, --brass).
const INK = '#111316';
const INK_2 = '#3d4148';
const INK_3 = '#8a9099';
const CANVAS = '#f6f6f3';
const BORDER = '#e7e5e0';
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function layout(
  title: string,
  paragraphs: string[],
  action?: { label: string; url: string },
  /** Nota pequena depois do botão (ex.: por que a pessoa recebe e como parar). */
  footnote?: string,
) {
  const body = paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 20px;font-size:17px;line-height:1.65;color:${INK_2}">${escapeHtml(p)}</p>`,
    )
    .join('');
  const button = action
    ? `<p style="margin:32px 0 16px"><a href="${escapeHtml(action.url)}" style="display:inline-block;background:${INK};color:#ffffff;font-size:16px;font-weight:600;padding:16px 32px;border-radius:10px;text-decoration:none">${escapeHtml(action.label)}</a></p><p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:${INK_3}">Se o botão não funcionar, copie e cole este endereço no navegador:<br><span style="word-break:break-all">${escapeHtml(action.url)}</span></p>`
    : '';
  const note = footnote
    ? `<p style="margin:24px 0 8px;font-size:13px;line-height:1.6;color:${INK_3}">${escapeHtml(footnote)}</p>`
    : '';
  return `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;padding:0;background:${CANVAS};font-family:${SANS}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CANVAS};padding:40px 16px">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${BORDER};border-radius:16px">
            <tr>
              <td style="padding:32px 40px 24px">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding-right:10px"><img src="cid:${LASTRO_LOGO_CONTENT_ID}" width="36" height="36" alt="Lastro" style="display:block;border-radius:9px" /></td>
                    <td style="font-family:${SERIF};font-size:22px;font-weight:600;color:${INK};letter-spacing:-0.01em">Lastro</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 40px;border-top:1px solid ${BORDER}"></td>
            </tr>
            <tr>
              <td style="padding:36px 40px 8px">
                <h1 style="margin:0 0 24px;font-family:${SERIF};font-size:26px;line-height:1.35;font-weight:600;color:${INK}">${escapeHtml(title)}</h1>
                ${body}${button}${note}
              </td>
            </tr>
            <tr>
              <td style="padding:8px 40px 32px">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${BORDER}">
                  <tr>
                    <td style="padding-top:24px;font-size:13px;line-height:1.6;color:${INK_3}">
                      Lastro — suas finanças com clareza.<br>
                      © ${new Date().getFullYear()} Lastro. Todos os direitos reservados.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

const brl = (cents: number) =>
  (cents / 100)
    .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    .replace(/\u00a0/g, ' ');

/** "R$ 175,00 por ano: R$ 14,58 por mês, cerca de R$ 0,48 por dia" — tudo derivado do preço. */
function annualPitch(prices: MailPrices): string {
  const perMonth = Math.round(prices.annualCents / 12);
  const perDay = Math.round(prices.annualCents / 365);
  return `No Anual, o Lastro sai por ${brl(prices.annualCents)} por ano: ${brl(perMonth)} por mês, cerca de ${brl(perDay)} por dia. No Mensal, ${brl(prices.monthlyCents)} por mês.`;
}

// Rodapé das dicas do teste grátis: diz por que a pessoa recebe e como parar.
const TIPS_FOOTER =
  'Você recebe esta dica porque começou o teste grátis do Lastro. Para não receber mais, desligue "Dicas do Lastro" em Perfil e preferências › Notificações.';

const formatDate = (date: Date) =>
  date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'America/Sao_Paulo',
  });

export function renderMail(kind: MailKind, params: MailParams & { appUrl: string }): Rendered {
  const greeting = params.name ? `Olá, ${params.name}!` : 'Olá!';

  switch (kind) {
    case 'EMAIL_VERIFICATION': {
      const lines = [
        greeting,
        'Confirme seu e-mail para ativar sua conta no Lastro. O link é válido por 24 horas.',
        'Se você não criou uma conta, ignore esta mensagem.',
      ];
      return {
        subject: 'Confirme seu e-mail no Lastro',
        text: `${lines.join('\n\n')}\n\n${params.link}`,
        html: layout('Confirme seu e-mail', lines, {
          label: 'Confirmar e-mail',
          url: params.link ?? '',
        }),
      };
    }
    case 'ACCOUNT_ALREADY_EXISTS': {
      const loginUrl = `${params.appUrl}/entrar`;
      const lines = [
        greeting,
        'Alguém tentou criar uma conta no Lastro com este e-mail, mas você já possui cadastro.',
        'Se foi você, basta entrar. Esqueceu a senha? Use a opção "Esqueci minha senha" na tela de login.',
        'Se não foi você, pode ignorar esta mensagem — sua conta continua segura.',
      ];
      return {
        subject: 'Você já tem uma conta no Lastro',
        text: `${lines.join('\n\n')}\n\n${loginUrl}`,
        html: layout('Você já tem uma conta', lines, { label: 'Entrar no Lastro', url: loginUrl }),
      };
    }
    case 'PASSWORD_RESET': {
      const lines = [
        greeting,
        'Recebemos um pedido para redefinir sua senha. O link é válido por 1 hora e só pode ser usado uma vez.',
        'Se você não pediu a redefinição, ignore esta mensagem; sua senha atual continua valendo.',
      ];
      return {
        subject: 'Redefinição de senha do Lastro',
        text: `${lines.join('\n\n')}\n\n${params.link}`,
        html: layout('Redefinir senha', lines, {
          label: 'Redefinir senha',
          url: params.link ?? '',
        }),
      };
    }
    case 'NOTIFICATION': {
      const lines = [greeting, params.text ?? ''];
      const title = params.title ?? 'Novidades no Lastro';
      return {
        subject: title,
        text: `${lines.join('\n\n')}${params.link ? `\n\n${params.link}` : ''}\n\nVocê pode ajustar estes avisos em Configurações › Notificações.`,
        html: layout(
          title,
          [...lines, 'Você pode ajustar estes avisos em Configurações › Notificações.'],
          params.link ? { label: 'Abrir no Lastro', url: params.link } : undefined,
        ),
      };
    }
    case 'PASSWORD_CHANGED': {
      const lines = [
        greeting,
        'Sua senha do Lastro foi alterada e as demais sessões foram encerradas.',
        'Se não foi você, redefina sua senha imediatamente pela opção "Esqueci minha senha".',
      ];
      return {
        subject: 'Sua senha do Lastro foi alterada',
        text: lines.join('\n\n'),
        html: layout('Senha alterada', lines),
      };
    }
    case 'SUBSCRIPTION_EXPIRING_SOON': {
      const days = params.days ?? 3;
      const billingUrl = `${params.appUrl}/assinatura`;
      const lines = [
        greeting,
        `Seu acesso completo ao Lastro vence em ${days} dia${days === 1 ? '' : 's'}. Depois disso, sua conta passa para o plano Grátis.`,
        'No Grátis você continua com o painel, o patrimônio líquido e os lançamentos manuais, mas com limite de contas, cartões, metas e importações. Assine o Mensal ou o Anual para manter tudo liberado.',
      ];
      return {
        subject: `Seu acesso ao Lastro vence em ${days} dia${days === 1 ? '' : 's'}`,
        text: `${lines.join('\n\n')}\n\n${billingUrl}`,
        html: layout('Seu acesso está prestes a vencer', lines, {
          label: 'Renovar agora',
          url: billingUrl,
        }),
      };
    }
    case 'SUBSCRIPTION_EXPIRED': {
      const billingUrl = `${params.appUrl}/assinatura`;
      const lines = [
        greeting,
        'Seu acesso completo ao Lastro venceu e sua conta passou para o plano Grátis.',
        'Nada foi apagado: tudo o que você cadastrou continua lá. Relatórios, orçamentos, investimentos e projeções voltam quando você assinar o Mensal ou o Anual.',
      ];
      return {
        subject: 'Sua conta do Lastro passou para o plano Grátis',
        text: `${lines.join('\n\n')}\n\n${billingUrl}`,
        html: layout('Você está no plano Grátis', lines, { label: 'Ver planos', url: billingUrl }),
      };
    }
    case 'TRIAL_IMPORT_NUDGE': {
      const url = `${params.appUrl}/lancamentos/importar`;
      const lines = [
        greeting,
        'Sua conta no Lastro está pronta. O jeito mais rápido de ver o seu mês organizado é importar o extrato do banco.',
        'Baixe o arquivo OFX ou CSV no app ou no site do seu banco e envie no Lastro. As categorias vêm sugeridas, possíveis duplicatas aparecem marcadas e você revisa tudo antes de confirmar.',
        'Sem a senha do banco: o Lastro não se conecta à sua conta bancária.',
      ];
      return {
        subject: 'Seu mês organizado a partir do extrato',
        text: `${lines.join('\n\n')}\n\n${url}\n\n${TIPS_FOOTER}`,
        html: layout(
          'Comece pelo extrato do banco',
          lines,
          {
            label: 'Importar extrato',
            url,
          },
          TIPS_FOOTER,
        ),
      };
    }
    case 'TRIAL_CONNECTOR': {
      const url = `${params.appUrl}/conectar-claude`;
      const lines = [
        greeting,
        'Seus lançamentos já estão no Lastro. Com o conector, você consulta e registra tudo numa conversa com o Claude ou com o Codex, em português.',
        'Por exemplo: "Quanto gastei com delivery este mês?", "Lança R$ 48,90 de iFood no cartão" ou "Estou no ritmo da minha meta?".',
        'Você autoriza uma vez e desconecta quando quiser.',
      ];
      return {
        subject: 'Pergunte ao Claude quanto você gastou este mês',
        text: `${lines.join('\n\n')}\n\n${url}\n\n${TIPS_FOOTER}`,
        html: layout(
          'Use o Lastro pelo Claude ou pelo Codex',
          lines,
          {
            label: 'Conectar ao Claude',
            url,
          },
          TIPS_FOOTER,
        ),
      };
    }
    case 'TRIAL_LAST_DAY': {
      const url = `${params.appUrl}/assinatura`;
      const lines = [
        greeting,
        'Seu teste grátis do Lastro termina nas próximas 24 horas. Depois disso, sua conta passa para o plano Grátis, e nada do que você cadastrou é apagado.',
        ...(params.prices ? [annualPitch(params.prices)] : []),
        'Dá para pagar com Pix, boleto ou cartão, sem fidelidade.',
      ];
      return {
        subject: 'Último dia do seu teste grátis no Lastro',
        text: `${lines.join('\n\n')}\n\n${url}\n\n${TIPS_FOOTER}`,
        html: layout(
          'Seu teste grátis está acabando',
          lines,
          {
            label: 'Escolher meu plano',
            url,
          },
          TIPS_FOOTER,
        ),
      };
    }
    case 'PAYMENT_PENDING': {
      const payment = params.payment;
      const billingUrl = `${params.appUrl}/assinatura`;
      const plan = payment?.plan === 'ANNUAL' ? 'Anual' : 'Mensal';
      const amount = payment ? ` (${brl(payment.amountCents)})` : '';
      const boletoOpen = payment?.method === 'BOLETO' && payment.boletoUrl && payment.boletoDueAt;
      const howTo =
        payment?.method === 'PIX'
          ? 'O código Pix vale só por alguns minutos. Para pagar, gere um código novo na página de assinatura: leva um clique.'
          : boletoOpen
            ? `Seu boleto vence em ${formatDate(payment.boletoDueAt!)}. Depois de pago, ele pode levar alguns dias úteis para ser compensado.`
            : 'Para concluir, volte à página de assinatura e escolha Pix, boleto ou cartão.';
      const lines = [
        greeting,
        `Você começou a assinar o Lastro ${plan}${amount}, mas o pagamento não foi concluído.`,
        howTo,
        'Se você já pagou, pode ignorar este e-mail.',
      ];
      const action = boletoOpen
        ? { label: 'Ver boleto', url: payment.boletoUrl! }
        : { label: 'Concluir pagamento', url: billingUrl };
      return {
        subject:
          payment?.reminder === 'second'
            ? 'Lembrete: sua assinatura do Lastro está esperando'
            : 'Seu pagamento do Lastro não foi concluído',
        text: `${lines.join('\n\n')}\n\n${action.url}`,
        html: layout('Faltou concluir o pagamento', lines, action),
      };
    }
    case 'WINBACK_EXTEND': {
      const url = `${params.appUrl}/assinatura`;
      const lines = [
        greeting,
        'Seu teste grátis do Lastro terminou e sua conta está no plano Grátis. Se não deu tempo de experimentar com calma, você pode ganhar mais 7 dias com tudo liberado.',
        'É só tocar no botão e confirmar na página de assinatura. Não precisa de cartão, e tudo o que você já cadastrou continua lá.',
        'Os dias extras valem uma vez por conta.',
      ];
      return {
        subject: 'Mais 7 dias para testar o Lastro',
        text: `${lines.join('\n\n')}\n\n${url}\n\n${TIPS_FOOTER}`,
        html: layout(
          'Quer mais uma semana?',
          lines,
          { label: 'Ganhar mais 7 dias', url },
          TIPS_FOOTER,
        ),
      };
    }
    case 'WINBACK_PLANS': {
      const url = `${params.appUrl}/assinatura`;
      const lines = [
        greeting,
        'Seu teste grátis terminou, mas seus lançamentos, contas e metas continuam salvos no plano Grátis. Nada foi apagado.',
        'Quando quiser voltar a ter orçamento, reserva, investimentos, relatórios, projeções e o conector de IA, é só assinar.',
        ...(params.prices ? [annualPitch(params.prices)] : []),
        'Dá para pagar com Pix, boleto ou cartão, sem fidelidade.',
      ];
      return {
        subject: 'Seus dados continuam no Lastro',
        text: `${lines.join('\n\n')}\n\n${url}\n\n${TIPS_FOOTER}`,
        html: layout(
          'Tudo continua onde você deixou',
          lines,
          { label: 'Ver planos', url },
          TIPS_FOOTER,
        ),
      };
    }
  }
}
