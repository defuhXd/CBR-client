import type { Request, Response } from 'express';
import crypto from 'node:crypto';

export const CLIENT_ID_HEADER = 'x-client-id';

export function getClientId(req: Request, res?: Response): string {
  const fromHeader = req.header(CLIENT_ID_HEADER);
  if (fromHeader && fromHeader.length >= 8) return fromHeader;

  // fallback: генерим новый и пробрасываем обратно
  const created = crypto.randomUUID();
  if (res) res.setHeader(CLIENT_ID_HEADER, created);
  return created;
}
