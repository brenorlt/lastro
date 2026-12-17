export const DIRECT_SOURCE = 'direto';
const MAX_SOURCE_LENGTH = 64;

/** Hosts de redes e buscadores que chegam com subdomínios variados viram um nome só. */
const HOST_ALIASES: [RegExp, string][] = [
  [/^(t\.co|(mobile\.)?twitter\.com|x\.com)$/, 'x'],
  [/^(l\.|m\.)?instagram\.com$/, 'instagram'],
  [/^(l\.|lm\.|m\.)?facebook\.com$/, 'facebook'],
  [/^(m\.)?youtube\.com$|^youtu\.be$/, 'youtube'],
  [/^(www\.)?linkedin\.com$|^lnkd\.in$/, 'linkedin'],
  [/^(www\.)?tiktok\.com$/, 'tiktok'],
  [/^(www\.)?reddit\.com$|^out\.reddit\.com$/, 'reddit'],
  [/^google\.[a-z.]+$|^com\.google\.android\./, 'google'],
  [/^(www\.)?bing\.com$/, 'bing'],
  [/^(chat\.openai\.com|chatgpt\.com)$/, 'chatgpt'],
  [/^claude\.ai$/, 'claude'],
];

/**
 * Origem de uma visita: utm_source ou host de quem indicou, em minúsculas, sem "www." e só com
 * letras, números, ponto, hífen e sublinhado. Vazio ou inválido vira "direto".
 */
export function normalizeSource(raw: unknown): string {
  if (typeof raw !== 'string') return DIRECT_SOURCE;
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, MAX_SOURCE_LENGTH);
  if (!clean) return DIRECT_SOURCE;
  return HOST_ALIASES.find(([pattern]) => pattern.test(clean))?.[1] ?? clean;
}
