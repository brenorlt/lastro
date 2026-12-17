import { Module } from '@nestjs/common';
import { TrustedOriginGuard } from '../../auth/security/trusted-origin.guard.js';
import { FunnelController } from './funnel.controller.js';
import { FunnelService } from './funnel.service.js';

@Module({
  controllers: [FunnelController],
  providers: [FunnelService, TrustedOriginGuard],
})
export class FunnelModule {}
