import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { normalizeSource } from './funnel-source.js';
import type { TrackFunnelEventDto } from './funnel.dto.js';

@Injectable()
export class FunnelService {
  constructor(private readonly prisma: PrismaService) {}

  /** Grava só o passo, a origem normalizada e a hora: nada que identifique quem visitou. */
  async track(dto: TrackFunnelEventDto): Promise<void> {
    await this.prisma.funnelEvent.create({
      data: { name: dto.name, source: normalizeSource(dto.source) },
    });
  }
}
