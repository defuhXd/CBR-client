import type { RequestHandler } from 'express';

export const notFoundMiddleware: RequestHandler = (req, res) => {
  res.status(404).json({ error: `Маршрут не найден: ${req.method} ${req.path}` });
};
