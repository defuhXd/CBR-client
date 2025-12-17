import { z } from 'zod';
import type { CurrencyInfo, Rates } from './currency.types.js';
import { AppError } from '../../shared/errors/AppError.js';
import { cbrXmlParser } from './cbr.parser.config.js';

function toArray<T>(val: T | T[]): T[] {
  return Array.isArray(val) ? val : [val];
}

function parseCbrNumber(value: string): number {
  const normalized = value.replace(',', '.');
  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    throw new AppError('Некорректное число в ответе ЦБ', 502, { value });
  }
  return num;
}

const ValuteSchema = z
  .object({
    CharCode: z.string(),
    Name: z.string(),
    Nominal: z.string(),
    Value: z.string()
  })
  .passthrough();

const RootSchema = z.object({
  ValCurs: z
    .object({
      Date: z.string(),
      Valute: z.union([z.array(ValuteSchema), ValuteSchema])
    })
    .passthrough()
});

export function parseCbrXml(xml: string, selectedCodes: string[]) {
  const parsedUnknown = cbrXmlParser.parse(xml);

  const parsed = RootSchema.safeParse(parsedUnknown);
  if (!parsed.success) {
    throw new AppError('Некорректный формат XML-ответа ЦБ', 502, {
      issues: parsed.error.issues.map((i) => ({ path: i.path, message: i.message }))
    });
  }

  const root = parsed.data.ValCurs;
  const publishedDateStr = root.Date;
  const valutes = toArray(root.Valute);

  const allCurrencies: CurrencyInfo[] = valutes.map((v) => ({
    code: v.CharCode,
    name: v.Name,
    nominal: Number(v.Nominal) || 1
  }));

  const perOneMap = new Map<string, number>();
  for (const v of valutes) {
    const nominal = Number(v.Nominal) || 1;
    const value = parseCbrNumber(v.Value);
    perOneMap.set(v.CharCode, Number((value / nominal).toFixed(4)));
  }

  const rates: Rates = {};
  for (const code of selectedCodes) {
    rates[code] = perOneMap.get(code) ?? null;
  }

  return { publishedDateStr, allCurrencies, rates };
}
