import { Router } from 'express';
import { CurrencyController } from './currency.controller.js';

export function currencyRoutes() {
  const r = Router();
  const c = new CurrencyController();

  r.get('/currency', c.getCurrency);
  r.get('/currencies', c.getCatalog);

  return r;
}
