import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors/AppError.js';
import { logger } from '../shared/utils/logger.js';
import { env } from '../config/env.js';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  let status = 500;
  let message = 'Внутренняя ошибка сервера';
  let details: unknown;

  if (err instanceof AppError) {
    status = err.status;
    message = err.message;
    details = err.details;
  } else if (err instanceof ZodError) {
    status = 400;
    message = 'Некорректные данные запроса';
    details = err.flatten();
  }

  const isProd = env.NODE_ENV === 'production';

  logger.error(
    {
      err,
      status,
      path: req.path,
      method: req.method,
      requestId: (req as any).requestId
    },
    'Request failed'
  );

  const payload: any = { error: message, requestId: (req as any).requestId };
  if (!isProd && details) payload.details = details;
  if (!isProd && err instanceof Error && err.stack) payload.stack = err.stack;

  res.status(status).json(payload);
}
