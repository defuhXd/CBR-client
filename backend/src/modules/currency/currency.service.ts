import { DateTime } from 'luxon';
import { CbrClient } from './cbr.client.js';
import { todayMsk } from '../../shared/utils/dates.js';
import type { Rates, CurrencyInfo } from './currency.types.js';
import { AppError } from '../../shared/errors/AppError.js';

export class CurrencyService {
  constructor(private cbr = new CbrClient()) {}

  private readonly maxLookbackDays = 45;

  async getCatalog(
    requestId?: string
  ): Promise<{ publishedDate: DateTime; allCurrencies: CurrencyInfo[] }> {
    // catalog берём с “сегодня” — если ЦБ сегодня не публиковал, publishedDate будет прошлым рабочим
    const today = todayMsk();
    const out = await this.cbr.fetchDay(today, [], requestId); // rates пустые
    return { publishedDate: out.publishedDate, allCurrencies: out.allCurrencies };
  }

  async getCurrentAndPrevious(selectedCodes: string[], requestId?: string) {
    const today = todayMsk();

    // 1) получаем “текущий опубликованный день” (может быть вчера/позавчера)
    const current = await this.cbr.fetchDay(today, selectedCodes, requestId);

    // 2) ищем предыдущий опубликованный: идём назад, пока publishedDate не станет меньше
    //    максимум maxLookbackDays попыток, чтобы не уйти в бесконечность (длинные праздники)
    let cursor = current.publishedDate.minus({ days: 1 }).startOf('day');
    for (let i = 0; i < this.maxLookbackDays; i++) {
      const prevCandidate = await this.cbr.fetchDay(cursor, selectedCodes, requestId);

      if (prevCandidate.publishedDate < current.publishedDate) {
        return {
          date: current.publishedDate.toFormat('dd/LL/yyyy'),
          rates: current.rates,
          previous: {
            date: prevCandidate.publishedDate.toFormat('dd/LL/yyyy'),
            rates: prevCandidate.rates
          }
        };
      }

      cursor = cursor.minus({ days: 1 });
    }

    throw new AppError('Не удалось найти предыдущий опубликованный день.', 502);
  }

  // helper: только числа (на случай null)
  filterNumericRates(rates: Rates): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(rates)) {
      if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    }
    return out;
  }
}
