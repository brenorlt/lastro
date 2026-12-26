import {
  All,
  Delete,
  Param,
  ParseUUIDPipe,
  HttpCode,
  Controller,
  Get,
  Header,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Request, Response } from 'express';
import {
  RequireTrustedOrigin,
  TrustedOriginGuard,
} from '../../auth/security/trusted-origin.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { SkipBilling } from '../../common/decorators/skip-billing.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { AdminGuard } from './admin.guard.js';
import { AdminMcpService } from './admin-mcp.service.js';

@ApiExcludeController()
@SkipBilling()
@Controller('admin/mcp')
export class AdminMcpController {
  constructor(private readonly mcp: AdminMcpService) {}

  @Get('keys')
  @UseGuards(AdminGuard)
  @Header('Cache-Control', 'no-store')
  keys(@CurrentUser() user: AuthUser) {
    return this.mcp.keys(user.id);
  }

  @Post('keys')
  @UseGuards(AdminGuard)
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  issue(@CurrentUser() user: AuthUser) {
    return this.mcp.issue(user.id);
  }

  @Delete('keys/:id')
  @UseGuards(AdminGuard)
  @HttpCode(204)
  async revoke(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    await this.mcp.revoke(user.id, id);
  }

  @Public()
  @UseGuards(TrustedOriginGuard)
  @RequireTrustedOrigin({ allowMissing: true })
  @All()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  async handle(@Req() req: Request, @Res() res: Response) {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.status(405).set('Allow', 'POST').end();
      return;
    }
    if (!(await this.mcp.authenticate(req.headers.authorization))) {
      res
        .status(401)
        .set('WWW-Authenticate', 'Bearer realm="lastro-admin"')
        .json({
          jsonrpc: '2.0',
          error: { code: -32001, message: 'Chave administrativa inválida ou expirada.' },
          id: null,
        });
      return;
    }
    const server = this.mcp.createServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    res.on('close', () => {
      void server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  }
}
