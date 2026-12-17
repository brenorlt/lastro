import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const FUNNEL_EVENT_NAMES = [
  'LANDING_VIEW',
  'SIGNUP_VIEW',
  'SIGNUP_START',
  'SIGNUP',
] as const;
export type FunnelEventNameValue = (typeof FUNNEL_EVENT_NAMES)[number];

export class TrackFunnelEventDto {
  @ApiProperty({
    enum: FUNNEL_EVENT_NAMES,
    description:
      'LANDING_VIEW: abriu a landing · SIGNUP_VIEW: abriu /cadastro · SIGNUP_START: começou a ' +
      'preencher · SIGNUP: concluiu o cadastro',
  })
  @IsIn(FUNNEL_EVENT_NAMES, { message: 'name inválido' })
  name: FunnelEventNameValue;

  @ApiPropertyOptional({
    maxLength: 200,
    example: 'instagram',
    description: 'utm_source ou host de quem indicou. Vazio = "direto"',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  source?: string;
}
