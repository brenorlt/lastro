"use client";

import { CalendarClock, ChevronRight, Clock, CreditCard, Landmark, MessagesSquare, Receipt, Shield, TrendingDown, Wallet } from "lucide-react";
import { StatTile } from "@/components/finance/stat-tile";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardAction, CardBody, CardFooter, CardHeader, CardNoticeIcon } from "@/components/ui/primitives";
import { toast } from "@/components/ui/toaster";
import { DsExample, DsSection } from "../section";

const RULES: [string, string][] = [
  ["highlight", "Uma escolha recomendada entre várias. No máximo um por tela."],
  ["notice", "Algo que pede atenção, mas não é erro: convite, teste acabando, pagamento pendente."],
  ["sunken", "Conteúdo secundário dentro de outro card."],
  ["interactive", "O card inteiro abre ou edita alguma coisa. Sempre com CardAction."],
];

/* Variantes de tom: renderizadas duas vezes, no tema claro e no escuro. */
function ToneGallery() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card padding="md">
        <p className="text-sm font-medium text-ink">Padrão</p>
        <p className="mt-1 text-xs text-ink-3">O card de sempre. Sem propriedades.</p>
      </Card>
      <Card tone="highlight" badge="Recomendado" padding="md" className="mt-3 sm:mt-0">
        <p className="text-sm font-medium text-ink">Anual</p>
        <p className="mt-1 text-xs text-ink-3">tone=&quot;highlight&quot; com badge</p>
      </Card>
      <Card tone="notice" padding="md" className="flex items-center gap-4 sm:col-span-2">
        <CardNoticeIcon icon={MessagesSquare} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">Novo: use o Lastro conversando com o Claude</p>
          <p className="text-xs text-ink-2">tone=&quot;notice&quot;: faixa e ícone cor de latão.</p>
        </div>
        <Button size="sm" variant="secondary">Ver como</Button>
      </Card>
      <Card padding="md" className="sm:col-span-2">
        <p className="text-sm font-medium text-ink">Card com conteúdo secundário</p>
        <Card tone="sunken" padding="sm" className="mt-3">
          <p className="text-xs text-ink-2">tone=&quot;sunken&quot;: fundo rebaixado, sem borda nem sombra.</p>
        </Card>
      </Card>
    </div>
  );
}

export function CardsSection() {
  return (
    <DsSection
      id="cards"
      eyebrow="Componentes"
      title="Cards"
      description="Um Card só, com variantes. Antes de escrever classes num card, veja se uma propriedade resolve. Variante nova só entra quando duas telas usam o mesmo padrão."
    >
      <div className="space-y-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <DsExample label="Tom · tema claro">
            <ToneGallery />
          </DsExample>
          <DsExample label="Tom · tema escuro">
            <div className="dark rounded-xl bg-canvas p-4 text-ink">
              <ToneGallery />
            </div>
          </DsExample>
        </div>

        <DsExample label="Quando usar cada uma">
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {RULES.map(([name, rule]) => (
              <div key={name}>
                <dt className="font-mono text-xs text-ink">{name}</dt>
                <dd className="text-ink-2">{rule}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-ink-3">Na mesma tela, um notice não disputa atenção com um highlight: se os dois aparecem juntos, o notice fica acima ou abaixo, nunca lado a lado.</p>
        </DsExample>

        <div className="grid gap-6 xl:grid-cols-2">
          <DsExample label="Card clicável · interactive + CardAction">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { name: "Nubank", meta: "Conta corrente", icon: Landmark },
                { name: "Inter Black", meta: "Cartão de crédito", icon: CreditCard },
              ].map((c) => (
                <Card key={c.name} interactive padding="md" className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-ink-2">
                    <c.icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      <CardAction onClick={() => toast(`Abrir ${c.name}`)}>{c.name}</CardAction>
                    </p>
                    <p className="truncate text-xs text-ink-3">{c.meta}</p>
                  </div>
                  <ChevronRight className="size-4 text-ink-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Card>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-3">O clique vale para o card inteiro e o anel de foco aparece no Tab. Outros botões dentro do card ficam por cima com relative z-10.</p>
          </DsExample>

          <DsExample label="Padding">
            <div className="flex flex-wrap items-start gap-3">
              {(["sm", "md", "lg"] as const).map((p) => (
                <Card key={p} padding={p}>
                  <div className="rounded-sm bg-accent-soft px-2 py-1 font-mono text-2xs text-accent">padding=&quot;{p}&quot;</div>
                </Card>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-3">sm 16 px · md 20 px · lg 20 px, 24 px a partir de sm. O padrão é none, para cards com CardHeader e CardBody.</p>
          </DsExample>
        </div>

        <DsExample label="Rodapé · CardFooter alinha as ações de cards lado a lado">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="flex flex-col">
              <CardHeader title="Cartão" description="Pague uma vez e renove quando quiser." />
              <CardFooter className="pt-4">
                <Button variant="secondary">Pagar com cartão</Button>
              </CardFooter>
            </Card>
            <Card tone="highlight" badge="Recomendado" className="flex flex-col">
              <CardHeader title="Cartão com recorrência" description="Renova sozinho todo mês. Cancele quando quiser." />
              <CardBody className="space-y-1 text-xs text-ink-2">
                <p>Sem boleto nem Pix para lembrar.</p>
                <p>Você recebe um e-mail antes de cada cobrança.</p>
              </CardBody>
              <CardFooter>
                <Button>Assinar com cartão</Button>
              </CardFooter>
            </Card>
          </div>
        </DsExample>

        <DsExample label="Números · StatTile (md no painel, sm em listas densas) com delta">
          <div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile label="Saldo em contas" value={12480} icon={Wallet} explainer="Soma das contas incluídas no patrimônio." />
            <StatTile label="Despesas" value={4210} icon={TrendingDown} explainer="Tudo que saiu no mês." delta={{ value: -12, goodWhen: "down" }} />
            <StatTile size="sm" label="Receitas" value={9800} icon={Receipt} delta={{ value: -4 }} />
            <StatTile size="sm" label="A pagar em 30 dias" value={1890} icon={CalendarClock} delta={{ value: 0 }} />
          </div>
        </DsExample>

        <DsExample label="Carregamento · o esqueleto tem a altura do card real">
          <div data-ds-skeleton-pairs className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile.Skeleton footer="link" />
            <StatTile
              label="Investimentos"
              value={38200}
              icon={Clock}
              footer={<span className="inline-flex items-center gap-1 text-2xs font-medium text-ink-3">Ver carteira <ChevronRight className="size-3" aria-hidden /></span>}
            />
            <StatTile.Skeleton footer="progress" />
            <StatTile
              label="Reserva de emergência"
              value={8500}
              icon={Shield}
              footer={
                <div className="space-y-1.5">
                  <Progress value={42} tone="brass" size="sm" label="Progresso da reserva" />
                  <p className="num text-2xs text-ink-3">Cobre 2,1 meses de 6</p>
                </div>
              }
            />
          </div>
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
            <Card.Skeleton rows={3} />
            <Card>
              <CardHeader title="Próximos vencimentos" description="Lançamentos pendentes dos próximos 30 dias" />
              <CardBody className="space-y-3">
                {["Aluguel", "Internet", "Academia"].map((t) => (
                  <div key={t} className="flex h-10 items-center justify-between rounded-md bg-surface-sunken px-3 text-sm text-ink">
                    {t}
                    <span className="text-xs text-ink-3">em 5 dias</span>
                  </div>
                ))}
              </CardBody>
            </Card>
          </div>
        </DsExample>
      </div>
    </DsSection>
  );
}
