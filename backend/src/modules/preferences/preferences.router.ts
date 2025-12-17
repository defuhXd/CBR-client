import { Router } from 'express';
import { PreferencesController } from './preferences.controller.js';

export function preferencesRoutes() {
  const r = Router();
  const c = new PreferencesController();

  r.get('/', c.get);
  r.put('/', c.put);

  return r;
}
