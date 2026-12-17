import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { SkipBilling } from '../../common/decorators/skip-billing.decorator.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import { ApiEnvelope, ApiErrors } from '../../common/swagger/api-responses.decorator.js';
import type { AppRequest } from '../../common/types/http.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { BillingService } from './billing.service.js';
import {
  BillingStatusDto,
  BoletoCheckoutDto,
  CheckoutBoletoDto,
  CheckoutPlanDto,
  HostedCheckoutDto,
  PixCheckoutDto,
} from './billing.dto.js';

@ApiTags('billing')
@SkipBilling()
@Controller('billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Status da assinatura do usuário (teste, pago, grátis, suspensa...)' })
  @ApiEnvelope(BillingStatusDto)
  status(@CurrentUser() user: AuthUser): Promise<BillingStatusDto> {
    return this.billing.getStatus(user.id);
  }

  @Post('checkout/pix')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Gera uma cobrança Pix avulsa (30 dias no mensal, 12 meses no anual)' })
  @ApiEnvelope(PixCheckoutDto)
  checkoutPix(
    @CurrentUser() user: AuthUser,
    @Body() dto: CheckoutPlanDto,
  ): Promise<PixCheckoutDto> {
    return this.billing.checkoutPix(user.id, dto.plan);
  }

  @Post('checkout/boleto')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Gera uma cobrança de boleto avulsa (30 dias no mensal, 12 meses no anual)',
  })
  @ApiEnvelope(BoletoCheckoutDto)
  checkoutBoleto(
    @CurrentUser() user: AuthUser,
    @Body() dto: CheckoutBoletoDto,
  ): Promise<BoletoCheckoutDto> {
    return this.billing.checkoutBoleto(user.id, dto.taxId, dto.plan);
  }

  @Post('checkout/card')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Gera um checkout de cartão avulso (30 dias no mensal, 12 meses no anual)',
  })
  @ApiEnvelope(HostedCheckoutDto)
  checkoutCard(
    @CurrentUser() user: AuthUser,
    @Body() dto: CheckoutPlanDto,
  ): Promise<HostedCheckoutDto> {
    return this.billing.checkoutCard(user.id, dto.plan);
  }

  @Post('checkout/subscription')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Gera um checkout de assinatura recorrente no cartão (renova todo mês ou todo ano)',
  })
  @ApiEnvelope(HostedCheckoutDto)
  @ApiErrors(ErrorCode.CONFLICT)
  checkoutSubscription(
    @CurrentUser() user: AuthUser,
    @Body() dto: CheckoutPlanDto,
  ): Promise<HostedCheckoutDto> {
    return this.billing.checkoutSubscription(user.id, dto.plan);
  }

  @Post('trial-extension')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Ganha 7 dias extras de teste',
    description:
      'Para quem deixou o teste vencer há 3 dias ou mais sem assinar. Uma vez por conta; devolve o status atualizado.',
  })
  @ApiEnvelope(BillingStatusDto)
  @ApiErrors(ErrorCode.TRIAL_EXTENSION_UNAVAILABLE)
  extendTrial(@CurrentUser() user: AuthUser): Promise<BillingStatusDto> {
    return this.billing.extendTrial(user.id);
  }

  @Post('cancel-subscription')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Cancela a recorrência no cartão',
    description: 'Sem multa: o acesso continua ativo até o fim do ciclo já pago.',
  })
  @ApiEnvelope(null, { status: 204 })
  cancelSubscription(@CurrentUser() user: AuthUser): Promise<void> {
    return this.billing.cancelSubscription(user.id);
  }

  @Public()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Recebe eventos da AbacatePay (chamado só pela AbacatePay)' })
  @ApiEnvelope(null, { status: 200 })
  @ApiErrors(ErrorCode.WEBHOOK_SIGNATURE_INVALID)
  async webhook(
    @Req() req: RawBodyRequest<AppRequest>,
    @Query('webhookSecret') webhookSecret: string | undefined,
    @Headers('x-webhook-signature') signature: string | undefined,
  ): Promise<{ ok: true }> {
    await this.billing.handleWebhook(req.rawBody ?? Buffer.alloc(0), webhookSecret, signature);
    return { ok: true };
  }
}
