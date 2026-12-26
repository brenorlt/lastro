import { AdminMcpController } from './admin-mcp.controller.js';
import { AdminMcpService } from './admin-mcp.service.js';
import { TrustedOriginGuard } from '../../auth/security/trusted-origin.guard.js';
import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { AdminFunnelService } from './admin-funnel.service.js';
import { AdminGuard } from './admin.guard.js';
import { AdminService } from './admin.service.js';

@Module({
  controllers: [AdminMcpController, AdminController],
  providers: [TrustedOriginGuard, AdminMcpService, AdminService, AdminFunnelService, AdminGuard],
})
export class AdminModule {}
