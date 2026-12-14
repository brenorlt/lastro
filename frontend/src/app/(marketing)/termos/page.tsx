import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/config/site";
import { pageMetadata } from "@/features/marketing/page-metadata";
import { LegalPage } from "@/features/marketing/components/legal-page";
import { ANNUAL_PRICE, FREE_LIMITS, MONTHLY_PRICE, TRIAL_DAYS } from "@/features/marketing/data";

const DESCRIPTION =
  "Termos de uso do Lastro: o que o serviço faz e não faz, teste grátis, preço, pagamento, cancelamento, conector de IA e responsabilidades.";

export const metadata: Metadata = pageMetadata({ title: "Termos de uso", description: DESCRIPTION, path: "/termos" });

/*
 * Texto escrito a partir do que o produto faz hoje (backend/src). Qualquer mudança em preço,
 * teste, formas de pagamento ou no conector precisa vir junto com a revisão deste texto.
 * Pendente: revisão jurídica antes de publicar.
 */
export default function TermsPage() {
  const monthly = `R$ ${MONTHLY_PRICE},00`;
  const annual = `R$ ${ANNUAL_PRICE},00`;
  return (
    <LegalPage
      title="Termos de uso"
      updated="dezembro de 2026"
      intro={
        <p>
          Estes termos valem para o uso do Lastro (site, aplicativo web e conector para assistentes de IA). Ao criar uma
          conta, você declara que leu e concorda com eles e com a{" "}
          <Link href="/privacidade" className="text-accent underline-offset-4 hover:underline">
            Política de privacidade
          </Link>
          .
        </p>
      }
    >
      <h2>1. O que é o Lastro</h2>
      <p>
        O Lastro é uma ferramenta de organização e planejamento financeiro pessoal. Ele reúne as contas, os cartões, os
        lançamentos, o orçamento, as metas, a reserva de emergência, os investimentos, os bens e as dívidas que você
        registra, e calcula a partir disso o seu patrimônio líquido, relatórios e projeções.
      </p>
      <p>
        Todos os números exibidos vêm das informações que você cadastra ou importa. O Lastro não se conecta à sua conta
        bancária, não tem acesso a ela e não pede a senha do seu banco.
      </p>

      <h2>2. O que o Lastro não é</h2>
      <p>
        O Lastro não é instituição financeira, banco, corretora, gestora nem consultoria de investimentos. Não guarda
        nem movimenta dinheiro, não faz pagamentos em seu nome, não recomenda investimentos e não garante rentabilidade
        ou resultado de qualquer tipo.
      </p>

      <h2>3. Sua conta</h2>
      <ul>
        <li>O Lastro é destinado a pessoas com 18 anos ou mais.</li>
        <li>
          Você se compromete a informar dados verdadeiros no cadastro e a manter sua senha em segurança. Se entrar com o
          Google, o acesso também depende da segurança da sua conta Google.
        </li>
        <li>
          Você é responsável pela exatidão das informações financeiras que registra. Em Perfil › Segurança você vê os
          dispositivos conectados e pode encerrar qualquer sessão.
        </li>
        <li>
          Se perceber uso indevido da sua conta, troque a senha, encerre as sessões e avise pelo e-mail{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </li>
      </ul>

      <h2>4. Planos, teste grátis, preço e pagamento</h2>
      <ul>
        <li>
          Há três planos: o <strong>Grátis</strong>, sem custo e sem prazo, com até {FREE_LIMITS.accounts} contas,{" "}
          {FREE_LIMITS.cards} cartão, {FREE_LIMITS.importsPerMonth} importação de extrato por mês e {FREE_LIMITS.goals}{" "}
          meta; o <strong>Mensal</strong>, por {monthly} por mês; e o <strong>Anual</strong>, por {annual} por ano. O
          Mensal e o Anual têm os mesmos recursos, todos liberados. O valor exibido na página de assinatura no momento
          do pagamento é o que vale.
        </li>
        <li>
          Toda conta nova começa com <strong>{TRIAL_DAYS} dias de teste grátis</strong>, com todos os recursos e sem
          cadastro de cartão. Nada é cobrado automaticamente ao fim do teste: se você não assinar, a conta passa para o
          plano Grátis.
        </li>
        <li>
          O pagamento é processado pela AbacatePay, por Pix, boleto ou cartão de crédito. Pix, boleto e cartão à vista
          liberam um período de acesso por pagamento (um mês no Mensal, doze meses no Anual), sem renovação automática.
          No cartão, você também pode optar pela assinatura recorrente, que renova sozinha a cada mês ou a cada ano até
          ser cancelada.
        </li>
        <li>
          Se o período pago terminar sem um novo pagamento, a conta volta para o plano Grátis. Nenhum dado é apagado: o
          que passar dos limites do Grátis continua guardado, e os recursos pagos voltam a ficar disponíveis quando você
          assinar. Você também pode excluir a conta a qualquer momento.
        </li>
        <li>
          Podemos suspender o acesso de uma conta em caso de fraude ou de contestação (estorno) de um pagamento,
          conforme a seção de encerramento destes termos.
        </li>
        <li>
          Se o preço mudar, avisaremos por e-mail com pelo menos 30 dias de antecedência. A mudança só vale para
          pagamentos feitos depois desse prazo.
        </li>
      </ul>

      <h2>5. Cancelamento e reembolso</h2>
      <ul>
        <li>Não há fidelidade nem multa.</li>
        <li>
          A assinatura recorrente no cartão pode ser cancelada em Assinatura. O acesso continua até o fim do período já
          pago e não há novas cobranças.
        </li>
        <li>
          Pela lei (art. 49 do Código de Defesa do Consumidor), você pode desistir da primeira contratação em até 7 dias
          a partir do pagamento e receber o valor de volta. Para isso, escreva para{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> com o e-mail da sua conta.
        </li>
      </ul>

      <h2>6. Seus dados</h2>
      <p>
        As informações que você registra continuam sendo suas. Usamos esses dados só para prestar o serviço a você, como
        explica a{" "}
        <Link href="/privacidade" className="text-accent underline-offset-4 hover:underline">
          Política de privacidade
        </Link>
        . Não vendemos seus dados. Você pode exportar relatórios em CSV e PDF enquanto tiver acesso e excluir a conta
        quando quiser.
      </p>

      <h2>7. Importação de extratos</h2>
      <p>
        Você pode importar extratos e faturas em OFX ou CSV gerados pelo seu banco. O arquivo é lido para montar uma
        prévia e não fica guardado. Só os lançamentos que você revisa e confirma são gravados. Categorias sugeridas e
        avisos de duplicata são automáticos e podem errar: confira antes de confirmar.
      </p>

      <h2>8. Conector para assistentes de IA</h2>
      <p>
        O Lastro oferece um conector (protocolo MCP) para usar sua conta pelo Claude, da Anthropic, e pelo Codex, da
        OpenAI. Ele só funciona depois que você autoriza o acesso, e pode ser desconectado a qualquer momento em Perfil
        › Apps conectados.
      </p>
      <ul>
        <li>
          Pelo conector, o assistente pode consultar seus dados e criar ou editar lançamentos, marcar contas como pagas
          e registrar aportes em metas. Ele não exclui dados, não acessa sua senha e não movimenta dinheiro.
        </li>
        <li>
          O que você conversa com o assistente e os dados que ele lê do Lastro passam a ser tratados também pela empresa
          responsável por ele, segundo os termos e a política de privacidade dela.
        </li>
        <li>
          Assistentes de IA podem interpretar pedidos de forma errada. Você é responsável pelas ações que pede e deve
          conferir os lançamentos criados ou alterados por eles.
        </li>
      </ul>

      <h2>9. Projeções, estimativas e cotações</h2>
      <p>
        Projeções, cenários, prazos de metas e estimativas são cálculos feitos a partir das premissas que você define.
        Servem de referência para planejamento, não são promessa nem recomendação. Cotações de mercado exibidas no
        painel vêm de fontes públicas de terceiros, podem ter atraso e são apenas informativas.
      </p>

      <h2>10. Uso permitido</h2>
      <p>Ao usar o Lastro, você concorda em não:</p>
      <ul>
        <li>acessar contas de outras pessoas ou tentar burlar autenticação, limites ou cobrança;</li>
        <li>
          sobrecarregar o serviço, automatizar acessos em massa ou extrair dados de forma automatizada fora do conector;
        </li>
        <li>usar o serviço para atividades ilegais ou para registrar dados de terceiros sem autorização.</li>
      </ul>

      <h2>11. Disponibilidade</h2>
      <p>
        Trabalhamos para manter o Lastro disponível e seguro, mas o serviço pode ficar fora do ar por manutenção, falhas
        de provedores ou motivos fora do nosso controle. Não há garantia de disponibilidade contínua. Recursos podem ser
        melhorados, alterados ou descontinuados; mudanças que tirem algo relevante do plano pago serão avisadas com
        antecedência.
      </p>

      <h2>12. Responsabilidade</h2>
      <p>
        O Lastro responde pelos danos que causar na prestação do serviço, nos termos do Código de Defesa do Consumidor.
        Não respondemos por decisões financeiras tomadas a partir das informações exibidas, por dados registrados de
        forma incorreta, nem por ações feitas por assistentes de IA que você autorizou.
      </p>

      <h2>13. Encerramento</h2>
      <p>
        Você pode excluir sua conta a qualquer momento em Perfil. Podemos suspender ou encerrar contas que violem estes
        termos, avisando por e-mail sempre que possível, salvo quando a lei ou a segurança do serviço exigirem ação
        imediata.
      </p>

      <h2>14. Mudanças nestes termos</h2>
      <p>
        Quando estes termos mudarem, atualizaremos a data no topo da página. Mudanças relevantes serão avisadas por
        e-mail ou no aplicativo antes de começarem a valer.
      </p>

      <h2>15. Lei aplicável e foro</h2>
      <p>
        Estes termos seguem as leis do Brasil. Eventuais disputas podem ser levadas ao foro do seu domicílio, como
        garante o Código de Defesa do Consumidor.
      </p>

      <h2>16. Contato</h2>
      <p>
        Dúvidas sobre estes termos: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
