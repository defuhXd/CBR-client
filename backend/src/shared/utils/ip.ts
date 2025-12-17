import type { Request } from 'express';

// Use Express-computed IP (respects trust proxy) and ignore user-supplied XFF to avoid spoofing.
export function getRequestIp(req: Request): string {
  return req.ip ?? '0.0.0.0';
}
