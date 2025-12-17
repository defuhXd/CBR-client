import { PreferencesModel } from './preferences.model.js';

export const DEFAULT_CURRENCIES = ['USD', 'EUR', 'CNY'];

export class PreferencesService {
  async getCurrencies(clientId: string): Promise<string[]> {
    const doc = await PreferencesModel.findOne({ clientId }).lean();
    return doc?.currencies?.length ? doc.currencies : DEFAULT_CURRENCIES;
  }

  async setCurrencies(clientId: string, currencies: string[]): Promise<string[]> {
    const unique = Array.from(new Set(currencies.map((c) => c.trim().toUpperCase()))).filter(Boolean);

    const saved = await PreferencesModel.findOneAndUpdate(
      { clientId },
      { $set: { currencies: unique } },
      { upsert: true, new: true }
    ).lean();

    return saved?.currencies ?? unique;
  }
}
