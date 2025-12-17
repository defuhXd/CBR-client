import { Router } from 'express';
import { HistoryController } from './history.controller.js';

export function historyRoutes() {
  const r = Router();
  const c = new HistoryController();
  r.get('/', c.get);
  return r;
}
