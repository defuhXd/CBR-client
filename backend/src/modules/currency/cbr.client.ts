import axios, { type AxiosInstance } from 'axios';
import { createRequire } from 'node:module';
import { DateTime } from 'luxon';

import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors/AppError.js';
import { toCbrQueryDate, parseCbrResponseDate } from '../../shared/utils/dates.js';
import { cacheGetOrSet } from '../../shared/utils/cache.js';
import { logger } from '../../shared/utils/logger.js';

import type { CurrencyInfo, Rates } from './currency.types.js';
import { parseCbrXml } from './cbr.parser.js';

const require = createRequire(import.meta.url);
const iconv: { decode: (buf: Buffer, enc: string) => string } = require('iconv-lite');

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      const ms = 150 * Math.pow(2, i);
      await new Promise((r) => setTimeout(r, ms));
    }
  }
  throw lastErr;
}

export class CbrClient {
  private http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      baseURL: env.CBR_BASE_URL,
      timeout: env.CBR_TIMEOUT_MS,
      responseType: 'arraybuffer',
      validateStatus: (s) => s >= 200 && s < 300
    });
  }

  async fetchDay(
    dateReq: DateTime,
    selectedCodes: string[],
    requestId?: string
  ): Promise<{ publishedDate: DateTime; allCurrencies: CurrencyInfo[]; rates: Rates }> {
    const dateParam = toCbrQueryDate(dateReq);
    const cacheKey = `cbr:xml:${dateParam}`;

    const xml = await cacheGetOrSet(cacheKey, 10 * 60_000, async () => {
      try {
        return await withRetry(async () => {
          const resp = await this.http.get('', { params: { date_req: dateParam } });
          const data = resp.data as ArrayBuffer | Buffer;
          const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
          return iconv.decode(buf, 'win1251');
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : typeof err === 'string' ? err : 'unknown error';
        logger.error({ err, date_req: dateParam, requestId }, 'CBR fetchDay error');
        throw new AppError('Не удалось получить курсы валют. Повторите позже.', 503, {
          provider: 'CBR',
          date_req: dateParam,
          message
        });
      }
    });

    const { publishedDateStr, allCurrencies, rates } = parseCbrXml(xml, selectedCodes);
    return { publishedDate: parseCbrResponseDate(publishedDateStr), allCurrencies, rates };
  }
}
