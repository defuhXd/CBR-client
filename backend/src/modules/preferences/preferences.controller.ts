import type { Request, Response } from 'express';
import { z } from 'zod';
import { getClientId } from '../../shared/utils/client.js';
import { PreferencesService } from './preferences.service.js';

const PutSchema = z.object({
  currencies: z
    .array(
      z
        .string()
        .trim()
        .min(2)
        .max(8)
        .regex(/^[A-Za-z]+$/, 'Только буквы')
    )
    .max(20)
    .default([])
});

export class PreferencesController {
  constructor(private service = new PreferencesService()) {}

  get = async (req: Request, res: Response) => {
    const clientId = getClientId(req, res);
    const currencies = await this.service.getCurrencies(clientId);
    res.json({ clientId, currencies });
  };

  put = async (req: Request, res: Response) => {
    const clientId = getClientId(req, res);
    const parsed = PutSchema.parse(req.body);
    const currencies = await this.service.setCurrencies(clientId, parsed.currencies);
    res.json({ clientId, currencies });
  };
}
