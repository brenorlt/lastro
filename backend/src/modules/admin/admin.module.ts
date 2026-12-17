import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminFunnelService } from './admin-funnel.service.js';
import { AdminGuard } from './admin.guard.js';
import { AdminService } from './admin.service.js';

@Module({
  controllers: [AdminController],
  providers: [AdminService, AdminFunnelService, AdminGuard],
})
export class AdminModule {}
