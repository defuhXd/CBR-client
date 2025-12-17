import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DateTime } from 'luxon';

// Prepare env before importing modules
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://example.invalid:27017/test';
process.env.SWAGGER_ENABLED = 'false';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.SWAGGER_SERVER_URL = 'http://localhost:3000';

const { CbrClient } = await import('../modules/currency/cbr.client.js');
const { CurrencyController } = await import('../modules/currency/currency.controller.js');
const { HistoryController } = await import('../modules/history/history.controller.js');
const { PreferencesController } = await import('../modules/preferences/preferences.controller.js');
const { HistoryService } = await import('../modules/history/history.service.js');
const { PreferencesService } = await import('../modules/preferences/preferences.service.js');

// In-memory fakes to avoid real Mongo/network
const memHistory: any[] = [];
const memPrefs = new Map<string, string[]>();

PreferencesService.prototype.getCurrencies = async function (clientId: string) {
  return memPrefs.get(clientId) ?? ['USD', 'EUR', 'CNY'];
};

PreferencesService.prototype.setCurrencies = async function (clientId: string, currencies: string[]) {
  const unique = Array.from(new Set(currencies.map((c) => c.trim().toUpperCase()))).filter(Boolean);
  memPrefs.set(clientId, unique);
  return unique;
};

HistoryService.prototype.saveRecord = async function (input: any) {
  memHistory.unshift({ ...input });
  if (memHistory.length > 10) memHistory.length = 10;
};

HistoryService.prototype.last10 = async function (clientId: string) {
  return memHistory.filter((h) => h.clientId === clientId);
};

// Stub CBR client to avoid network
const currentDate = DateTime.fromISO('2025-12-15', { zone: 'Europe/Moscow' });
const prevDate = currentDate.minus({ days: 3 });

CbrClient.prototype.fetchDay = async function (_dateReq: DateTime, selectedCodes: string[]) {
  const isPrev = _dateReq <= currentDate.minus({ days: 1 });
  const pubDate = isPrev ? prevDate : currentDate;
  const rates = Object.fromEntries(selectedCodes.map((code, idx) => [code, isPrev ? 80 + idx : 90 + idx]));
  return {
    publishedDate: pubDate,
    allCurrencies: selectedCodes.map((code) => ({ code, name: code, nominal: 1 })),
    rates
  };
};

const currencyController = new CurrencyController();
const historyController = new HistoryController();
const preferencesController = new PreferencesController();
const clientId = 'test-client';

function makeReq(opts: { body?: any; headers?: Record<string, string> }) {
  const headers = opts.headers ?? {};
  return {
    headers,
    body: opts.body ?? {},
    method: 'GET',
    path: '/',
    ip: '127.0.0.1',
    header(name: string) {
      return headers[name.toLowerCase()] ?? headers[name] ?? undefined;
    }
  } as any;
}

function makeRes() {
  const res: any = {
    statusCode: 200,
    body: undefined,
    headers: {} as Record<string, string>
  };
  res.status = (code: number) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj: any) => {
    res.body = obj;
    return res;
  };
  res.setHeader = (k: string, v: string) => {
    res.headers[k.toLowerCase()] = v;
  };
  return res;
}

beforeEach(() => {
  memHistory.length = 0;
  memPrefs.clear();
});

test('GET /api/v1/currency returns current and previous rates', async () => {
  const req = makeReq({ headers: { 'x-client-id': clientId } });
  const res = makeRes();
  await currencyController.getCurrency(req as any, res as any);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.date, '15/12/2025');
  assert.equal(res.body.previous.date, '12/12/2025');
  assert.deepEqual(Object.keys(res.body.rates).sort(), ['CNY', 'EUR', 'USD']);
});

test('history is stored after currency fetch', async () => {
  const req = makeReq({ headers: { 'x-client-id': clientId } });
  const res = makeRes();
  await currencyController.getCurrency(req as any, res as any);

  const historyReq = makeReq({ headers: { 'x-client-id': clientId } });
  const historyRes = makeRes();
  await historyController.get(historyReq as any, historyRes as any);

  assert.equal(historyRes.statusCode, 200);
  assert.ok(Array.isArray(historyRes.body.items));
  assert.ok(historyRes.body.items.length > 0);
});

test('preferences roundtrip', async () => {
  const putReq = makeReq({ headers: { 'x-client-id': clientId }, body: { currencies: ['usd', 'gbp'] } });
  const putRes = makeRes();
  await preferencesController.put(putReq as any, putRes as any);
  assert.equal(putRes.statusCode, 200);
  assert.deepEqual(putRes.body.currencies, ['USD', 'GBP']);

  const getReq = makeReq({ headers: { 'x-client-id': clientId } });
  const getRes = makeRes();
  await preferencesController.get(getReq as any, getRes as any);
  assert.deepEqual(getRes.body.currencies, ['USD', 'GBP']);
});
