import { Global, Module } from '@nestjs/common';
import { PlanLimitsService } from './plan-limits.service.js';

/** Global: os limites do plano Grátis são consultados por contas, cartões, metas e importação. */
@Global()
@Module({
  providers: [PlanLimitsService],
  exports: [PlanLimitsService],
})
export class PlanModule {}
