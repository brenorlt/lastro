import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  RequireTrustedOrigin,
  TrustedOriginGuard,
} from '../../auth/security/trusted-origin.guard.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { ErrorCode } from '../../common/errors/error-codes.js';
import { ApiEnvelope, ApiErrors } from '../../common/swagger/api-responses.decorator.js';
import { TrackFunnelEventDto } from './funnel.dto.js';
import { FunnelService } from './funnel.service.js';

@ApiTags('funnel')
@UseGuards(TrustedOriginGuard)
@Controller('funnel')
export class FunnelController {
  constructor(private readonly funnel: FunnelService) {}

  @Public()
  @Post('events')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  // Bloqueia envios de outros sites pelo navegador; o limite por IP segura o resto.
  @RequireTrustedOrigin({ allowMissing: true })
  @ApiOperation({
    summary: 'Conta um passo do topo do funil (visita, cadastro aberto/iniciado/concluído)',
    description: 'Anônimo: não grava usuário, IP nem user agent. Base do funil no painel admin.',
  })
  @ApiEnvelope(null, { status: 204 })
  @ApiErrors(ErrorCode.VALIDATION_ERROR, ErrorCode.CSRF_REJECTED, ErrorCode.RATE_LIMITED)
  async track(@Body() dto: TrackFunnelEventDto): Promise<void> {
    await this.funnel.track(dto);
  }
}
