import { env } from '../../config/env.js';

export function parseCorsOrigins(): string[] | '*' {
  const raw = env.CORS_ORIGIN.trim();
  if (raw === '*') return '*';

  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return items.length ? items : '*';
}
