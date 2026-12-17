import type { Metadata } from "next";
import { CookiePreferences } from "@/components/analytics/cookie-preferences";
import { CNPJ, CONTACT_EMAIL, FOUNDER_NAME } from "@/config/site";
import { pageMetadata } from "@/features/marketing/page-metadata";
import { LegalPage } from "@/features/marketing/components/legal-page";

const DESCRIPTION =
  "Como o Lastro trata seus dados pessoais e financeiros: o que coletamos, para quê, com quem compartilhamos, por quanto tempo guardamos e como exercer seus direitos pela LGPD.";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidade",
  description: DESCRIPTION,
  path: "/privacidade",
});

/*
 * Cada item descreve o que o código faz hoje (conferido em backend/src e prisma/schema.prisma).
 * Ao mudar coleta, provedores, retenção ou exclusão, atualize este texto junto.
 * Pendente: revisão jurídica antes de publicar.
 */
export default function PrivacyPage() {
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage
      title="Política de privacidade"
      updated="dezembro de 2026"
      intro={
        <p>
          Esta política explica como o Lastro trata seus dados pessoais, de acordo com a Lei Geral de Proteção de Dados
          (Lei nº 13.709/2018, LGPD). Em resumo: usamos seus dados só para fazer o Lastro funcionar para você, não nos
          conectamos ao seu banco e não vendemos nada.
        </p>
      }
    >
      <h2>1. Quem é o responsável</h2>
      <p>
        O controlador dos dados é o Lastro, CNPJ {CNPJ}. O encarregado pelo tratamento de dados pessoais é{" "}
        {FOUNDER_NAME}, que atende pelo e-mail {mail}.
      </p>

      <h2>2. Quais dados coletamos</h2>
      <h3>Dados de cadastro</h3>
      <ul>
        <li>Nome, e-mail e senha. A senha é guardada só como hash argon2id, nunca em texto.</li>
        <li>Telefone e foto de perfil, se você quiser informar.</li>
        <li>
          Se você entrar com o Google: nome, e-mail, foto de perfil e o identificador da sua conta Google. Não recebemos
          sua senha do Google.
        </li>
      </ul>
      <h3>Dados financeiros que você registra</h3>
      <ul>
        <li>
          Contas, cartões (nome, banco, bandeira, limite, dias de fechamento e vencimento e, se você quiser, os 4
          últimos dígitos; nunca o número completo), lançamentos, categorias, tags, orçamentos, metas, reserva de
          emergência, investimentos, bens e dívidas.
        </li>
        <li>
          Extratos importados (OFX ou CSV): o arquivo é lido para montar uma prévia e descartado em seguida. Só ficam
          guardados os lançamentos que você revisa e confirma.
        </li>
      </ul>
      <h3>Dados de pagamento</h3>
      <ul>
        <li>
          Situação da assinatura e histórico de pagamentos (valor, forma, data e status). Os dados do cartão são
          digitados direto no ambiente da AbacatePay; o Lastro não os recebe.
        </li>
        <li>CPF, apenas se você pagar por boleto, porque a emissão do boleto exige.</li>
      </ul>
      <h3>Dados de uso e segurança</h3>
      <ul>
        <li>
          Sessões ativas, com endereço IP, navegador e sistema, para você ver e encerrar acessos em Perfil › Segurança.
        </li>
        <li>
          Eventos de segurança (como login, senha errada, troca de senha e exclusão de conta), com data, IP e navegador.
        </li>
        <li>Registros técnicos do servidor (rota, horário, IP), usados para diagnosticar falhas e ataques.</li>
        <li>
          Se você conectar um assistente de IA: o nome do app autorizado, a data da autorização e do último uso. Os
          tokens de acesso são guardados só como hash.
        </li>
      </ul>

      <h2>3. Para que usamos e com qual base legal</h2>
      <ul>
        <li>
          <strong>Prestar o serviço</strong> (cadastro, cálculos, relatórios, projeções, notificações e e-mails da
          conta): execução do contrato com você (art. 7º, V, da LGPD).
        </li>
        <li>
          <strong>Cobrança</strong> e guarda dos registros de pagamento: execução do contrato e cumprimento de
          obrigações legais (art. 7º, II e V).
        </li>
        <li>
          <strong>Segurança</strong> (bloqueio contra tentativas de senha, registro de sessões e eventos, prevenção a
          fraudes): legítimo interesse e proteção do próprio titular (art. 7º, IX).
        </li>
        <li>
          <strong>Contagem anônima de visitas e cadastros</strong> (quantas pessoas abrem o site, a tela de cadastro e
          concluem o cadastro, e de qual site ou campanha vieram): legítimo interesse (art. 7º, IX). Não usa cookies e
          não grava nome, e-mail, IP, navegador nem qualquer identificador de quem visitou.
        </li>
        <li>
          <strong>Medição de uso do site e do app</strong> com Google Analytics: só com o seu consentimento (art. 7º,
          I), que você pode retirar quando quiser.
        </li>
      </ul>
      <p>
        Não usamos seus dados financeiros para publicidade, não traçamos perfil para terceiros e não vendemos dados.
      </p>

      <h2>4. Cookies e armazenamento no navegador</h2>
      <ul>
        <li>
          <strong>Essenciais:</strong> cookies de sessão que mantêm você conectado com segurança. Sem eles o login não
          funciona, então não dependem de consentimento.
        </li>
        <li>
          <strong>Análise (opcional):</strong> se você aceitar no aviso de cookies, carregamos o Google Analytics para
          entender quais telas e recursos são usados. Enviamos só o nome da tela e da ação e um identificador interno
          aleatório da conta, nunca valores, descrições, nome, e-mail ou qualquer dado financeiro. Sem aceite, o script
          do Google nem é carregado. <CookiePreferences />
        </li>
      </ul>

      <h2>5. Com quem compartilhamos</h2>
      <p>
        Compartilhamos dados apenas com os fornecedores necessários para operar o Lastro, que tratam os dados em nosso
        nome e para essas finalidades:
      </p>
      <ul>
        <li>
          <strong>Hospedagem e banco de dados</strong> (Vercel, Render e Neon): guardam e processam os dados da
          aplicação.
        </li>
        <li>
          <strong>E-mail</strong> (Resend): envio de e-mails da conta, como confirmação, recuperação de senha e avisos
          de assinatura.
        </li>
        <li>
          <strong>Pagamentos</strong> (AbacatePay): processa Pix, boleto e cartão, e recebe nome, e-mail e, no boleto,
          CPF.
        </li>
        <li>
          <strong>Google:</strong> login com Google, se você escolher, e Google Analytics, se você aceitar.
        </li>
        <li>
          <strong>Cotações de mercado</strong> (brapi.dev): para mostrar cotações no painel, enviamos os códigos dos
          ativos da sua carteira (por exemplo, PETR4), sem nenhum dado que identifique você.
        </li>
        <li>
          <strong>Assistentes de IA</strong> (Anthropic e OpenAI): só se você conectar o Claude ou o Codex. Nesse caso,
          os dados que o assistente consulta passam a ser tratados também por essa empresa, segundo a política dela.
        </li>
      </ul>
      <p>
        Também podemos compartilhar dados quando a lei ou uma ordem de autoridade competente exigir. Alguns desses
        fornecedores mantêm servidores fora do Brasil; nesses casos, a transferência internacional segue o art. 33 da
        LGPD.
      </p>

      <h2>6. Por quanto tempo guardamos</h2>
      <ul>
        <li>
          <strong>Enquanto a conta existir</strong>, inclusive no plano Grátis ou com o acesso suspenso, guardamos seus
          dados para você retomar de onde parou.
        </li>
        <li>
          <strong>Ao excluir a conta</strong>, apagamos na hora e de forma definitiva seu perfil, foto, dados
          financeiros, sessões, eventos de segurança, histórico de pagamentos e apps conectados. Fica apenas um registro
          de que uma exclusão aconteceu, sem vínculo com a conta, com o hash do e-mail, a data, o IP e o navegador da
          solicitação, para segurança e prevenção a fraudes.
        </li>
        <li>
          <strong>Sessões e links de e-mail</strong> vencidos ou revogados são apagados automaticamente cerca de 7 dias
          depois.
        </li>
        <li>
          Cópias de segurança e registros técnicos mantidos pelos provedores de hospedagem podem conter dados por um
          período limitado após a exclusão, até serem sobrescritos. Registros de pagamento guardados pela AbacatePay
          seguem as obrigações legais dela.
        </li>
      </ul>

      <h2>7. Seus direitos</h2>
      <p>Pela LGPD (art. 18), você pode, a qualquer momento:</p>
      <ul>
        <li>confirmar se tratamos seus dados e acessá-los;</li>
        <li>corrigir dados incompletos ou desatualizados (a maior parte direto em Perfil);</li>
        <li>pedir a anonimização, o bloqueio ou a eliminação de dados desnecessários ou excessivos;</li>
        <li>pedir a portabilidade dos dados (relatórios em CSV e PDF já podem ser exportados no app);</li>
        <li>saber com quem compartilhamos seus dados;</li>
        <li>retirar o consentimento dado para os cookies de análise;</li>
        <li>excluir sua conta e seus dados, direto em Perfil, sem precisar pedir para ninguém;</li>
        <li>reclamar à Autoridade Nacional de Proteção de Dados (ANPD).</li>
      </ul>
      <p>
        Para exercer qualquer direito que não esteja disponível no próprio app, escreva para {mail} a partir do e-mail
        da sua conta. Respondemos em até 15 dias.
      </p>

      <h2>8. Segurança</h2>
      <p>
        Toda a comunicação com o Lastro é criptografada (HTTPS). Senhas e tokens de acesso são guardados só como hash.
        Senhas erradas em sequência bloqueiam o acesso temporariamente. Você vê e encerra cada sessão em Perfil ›
        Segurança. Nenhum sistema é totalmente invulnerável; se houver um incidente de segurança que possa trazer risco
        a você, avisaremos você e a ANPD, como manda a lei.
      </p>

      <h2>9. Menores de idade</h2>
      <p>O Lastro é destinado a maiores de 18 anos e não coleta, de propósito, dados de crianças e adolescentes.</p>

      <h2>10. Mudanças nesta política</h2>
      <p>
        Quando esta política mudar, atualizaremos a data no topo. Mudanças relevantes serão avisadas por e-mail ou no
        aplicativo.
      </p>

      <h2>11. Contato</h2>
      <p>Dúvidas, pedidos sobre seus dados ou contato com o encarregado: {mail}.</p>
    </LegalPage>
  );
}
