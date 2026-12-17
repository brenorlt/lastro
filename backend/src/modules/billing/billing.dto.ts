import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, Matches } from 'class-validator';

export const BILLING_PLANS = ['MONTHLY', 'ANNUAL'] as const;
export type BillingPlanValue = (typeof BILLING_PLANS)[number];

export const SUBSCRIPTION_STATUSES = [
  'TRIALING',
  'ACTIVE',
  'FREE',
  'BLOCKED',
  'CANCELLED',
] as const;
export type SubscriptionStatusValue = (typeof SUBSCRIPTION_STATUSES)[number];

/** Plano escolhido no checkout. Sem `plan`, vale o mensal (compatível com o app antigo). */
export class CheckoutPlanDto {
  @ApiPropertyOptional({
    enum: BILLING_PLANS,
    default: 'MONTHLY',
    description: 'MONTHLY: 30 dias por pagamento. ANNUAL: 12 meses por pagamento',
  })
  @IsOptional()
  @IsIn(BILLING_PLANS, { message: 'Plano inválido' })
  plan?: BillingPlanValue;
}

const onlyDigits = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.replace(/\D/g, '') : value;

export class CheckoutBoletoDto extends CheckoutPlanDto {
  @ApiProperty({
    example: '39053344705',
    description: 'CPF ou CNPJ do pagador (só dígitos ou com máscara)',
  })
  @Transform(onlyDigits)
  @Matches(/^(\d{11}|\d{14})$/, { message: 'Informe um CPF ou CNPJ válido' })
  taxId: string;
}

export class FreeLimitsDto {
  @ApiProperty({ example: 2 }) accounts: number;
  @ApiProperty({ example: 1 }) cards: number;
  @ApiProperty({ example: 1 }) goals: number;
  @ApiProperty({ example: 1 }) importsPerMonth: number;
}

export class BillingStatusDto {
  @ApiProperty({
    enum: SUBSCRIPTION_STATUSES,
    description:
      'TRIALING e ACTIVE: tudo liberado. FREE: plano Grátis (limites). BLOCKED: suspenso (fraude ou estorno)',
  })
  status: SubscriptionStatusValue;

  @ApiProperty({
    enum: BILLING_PLANS,
    nullable: true,
    description: 'Plano do período pago em vigor (null no teste e no Grátis)',
  })
  plan: BillingPlanValue | null;

  @ApiProperty({ type: String, nullable: true, format: 'date-time' })
  trialEndsAt: string | null;

  @ApiProperty({ type: String, nullable: true, format: 'date-time' })
  currentPeriodEnd: string | null;

  @ApiProperty({ description: 'Recorrência cancelada, com acesso mantido até currentPeriodEnd' })
  cancelAtPeriodEnd: boolean;

  @ApiProperty({ description: 'Tem assinatura recorrente no cartão ativa (renova sozinha)' })
  hasRecurringSubscription: boolean;

  @ApiProperty({ example: '25.00', description: 'Preço do plano Mensal' })
  planPrice: string;

  @ApiProperty({ example: '175.00', description: 'Preço do plano Anual' })
  annualPrice: string;

  @ApiProperty({ type: () => FreeLimitsDto })
  freeLimits: FreeLimitsDto;

  @ApiProperty({
    description:
      'Pode ganhar 7 dias extras de teste (deixou o teste vencer há 3+ dias, nunca pagou nem estendeu)',
  })
  trialExtensionAvailable: boolean;
}

export class PixCheckoutDto {
  @ApiProperty({ example: 'pix_char_z2rSk6042t1mCKgGgeBpJe1u' })
  id: string;

  @ApiProperty({ description: 'Código copia-e-cola do Pix' })
  brCode: string;

  @ApiProperty({ description: 'QR Code em base64 (data:image/png;base64,...)' })
  brCodeBase64: string;

  @ApiProperty({ format: 'date-time' })
  expiresAt: string;
}

export class BoletoCheckoutDto {
  @ApiProperty({ example: 'bill_char_z2rSk6042t1mCKgGgeBpJe1u' })
  id: string;

  @ApiProperty({ description: 'Linha digitável do boleto' })
  barCode: string;

  @ApiProperty({ description: 'URL para visualizar e imprimir o boleto' })
  url: string;

  @ApiProperty({ description: 'Pix alternativo — código copia-e-cola' })
  brCode: string;

  @ApiProperty({ description: 'Pix alternativo — QR Code em base64 (data:image/png;base64,...)' })
  brCodeBase64: string;

  @ApiProperty({ format: 'date-time' })
  expiresAt: string;
}

export class HostedCheckoutDto {
  @ApiProperty({
    description: 'URL do checkout hospedado da AbacatePay para redirecionar o usuário',
  })
  url: string;
}
