import type { Request, Response } from 'express';
import { CurrencyService } from './currency.service.js';
import { PreferencesService, DEFAULT_CURRENCIES } from '../preferences/preferences.service.js';
import { HistoryService } from '../history/history.service.js';
import { getClientId } from '../../shared/utils/client.js';
import { getRequestIp } from '../../shared/utils/ip.js';
import { logger } from '../../shared/utils/logger.js';

export class CurrencyController {
  constructor(
    private currencyService = new CurrencyService(),
    private preferencesService = new PreferencesService(),
    private historyService = new HistoryService()
  ) {}

  getCurrency = async (req: Request, res: Response) => {
    const clientId = getClientId(req, res);
    const ip = getRequestIp(req);
    const requestId = (req as any).requestId as string | undefined;

    let selectedCodes = DEFAULT_CURRENCIES;
    try {
      selectedCodes = await this.preferencesService.getCurrencies(clientId);
    } catch (err) {
      logger.warn({ err, clientId }, 'Failed to load preferences, using defaults');
    }
    const payload = await this.currencyService.getCurrentAndPrevious(selectedCodes, requestId);

    // история — только “актуальные” курсы (rates текущего опубликованного дня)
    try {
      await this.historyService.saveRecord({
        clientId,
        ip,
        timestamp: new Date(),
        rates: this.currencyService.filterNumericRates(payload.rates)
      });
    } catch (err) {
      logger.warn({ err, clientId }, 'Failed to save history, responding with currency anyway');
    }

    res.json(payload);
  };

  getCatalog = async (req: Request, res: Response) => {
    const requestId = (req as any).requestId as string | undefined;
    const out = await this.currencyService.getCatalog(requestId);
    res.json({
      date: out.publishedDate.toFormat('dd/LL/yyyy'),
      currencies: out.allCurrencies
        .map((c) => ({ code: c.code, name: c.name }))
        .sort((a, b) => a.code.localeCompare(b.code))
    });
  };
}
