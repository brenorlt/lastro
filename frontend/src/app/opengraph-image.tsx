import { ImageResponse } from "next/og";
import { TRIAL_DAYS } from "@/features/marketing/data";

/**
 * Imagem de compartilhamento (og:image / twitter:image) de todas as rotas, gerada no build.
 * O next/og não lê variáveis CSS: as cores abaixo são cópia literal dos tokens claros de
 * globals.css (é a paleta da landing). Latão só na linha de lastro, que fala de patrimônio.
 */
const TOKENS = {
  canvas: "#e2e7f1",
  ink: "#244c4e",
  ink2: "#4c5267",
  action: "#9eea6c",
  brass: "#805f25",
};

export const alt = "Lastro — seu patrimônio líquido de verdade, numa tela só";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: TOKENS.canvas,
        color: TOKENS.ink,
      }}
    >
      {/* Marca: o "L" apoiado na linha de lastro (mesmo desenho de components/brand/logo.tsx). */}
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="64" height="64" viewBox="0 0 28 28">
          <rect width="28" height="28" rx="8" fill={TOKENS.ink} />
          <path
            d="M10 7.5v11h8.5"
            fill="none"
            stroke={TOKENS.canvas}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M7.5 21.5h13" stroke={TOKENS.action} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.01em" }}>Lastro</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: "-0.03em", fontWeight: 600, maxWidth: 980 }}>
          Seu patrimônio líquido de verdade, numa tela só.
        </div>
        <div
          style={{ display: "flex", width: 360, height: 6, marginTop: 36, borderRadius: 3, background: TOKENS.brass }}
        />
        <div style={{ fontSize: 32, color: TOKENS.ink2, marginTop: 32, maxWidth: 940, lineHeight: 1.35 }}>
          Contas, gastos e investimentos juntos, com as dívidas descontadas. Sem entregar a senha do banco.
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28 }}>
        <span style={{ color: TOKENS.ink2 }}>lastrofinance.com</span>
        <span
          style={{
            display: "flex",
            padding: "14px 28px",
            borderRadius: 999,
            background: TOKENS.action,
            color: TOKENS.ink,
            fontWeight: 600,
          }}
        >
          {`Plano grátis + ${TRIAL_DAYS} dias de tudo liberado`}
        </span>
      </div>
    </div>,
    { ...size },
  );
}
