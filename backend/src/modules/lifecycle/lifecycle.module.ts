import { Module } from '@nestjs/common';
import { LifecycleEmailJobService } from './lifecycle-email.job.js';

/** E-mails de ciclo de vida: dicas do teste grátis e lembrete de pagamento pendente. */
@Module({
  providers: [LifecycleEmailJobService],
  exports: [LifecycleEmailJobService],
})
export class LifecycleModule {}
