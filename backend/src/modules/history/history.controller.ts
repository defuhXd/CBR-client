import type { Request, Response } from 'express';
import { getClientId } from '../../shared/utils/client.js';
import { HistoryService } from './history.service.js';
import { logger } from '../../shared/utils/logger.js';

export class HistoryController {
  constructor(private service = new HistoryService()) {}

  get = async (req: Request, res: Response) => {
    const clientId = getClientId(req, res);
    let items: { timestamp: Date; ip: string; rates: Record<string, number> }[] = [];
    try {
      items = await this.service.last10(clientId);
    } catch (err) {
      items = [];
      logger.warn({ err, clientId }, 'Failed to load history, returning empty list');
    }
    res.json({
      clientId,
      items: items.map((it) => ({
        timestamp: it.timestamp,
        ip: it.ip,
        rates: it.rates
      }))
    });
  };
}
