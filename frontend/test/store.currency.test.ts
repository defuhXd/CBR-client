import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useCurrencyStore } from '@/stores/currency.store';
import { api } from '@/shared/api';

vi.mock('@/shared/api', () => {
  return {
    api: {
      get: vi.fn(),
      put: vi.fn()
    }
  };
});

const currencyPayload = {
  date: '15/12/2025',
  rates: { USD: 91, EUR: 100, GBP: 110 },
  previous: { date: '12/12/2025', rates: { USD: 90, EUR: 99, GBP: 111 } }
};

describe('currency store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    (api.get as any).mockImplementation((url: string) => {
      if (url === '/currency') return Promise.resolve({ data: currencyPayload });
      if (url === '/history') return Promise.resolve({ data: [] });
      return Promise.resolve({ data: {} });
    });
    (api.put as any).mockResolvedValue({ data: { currencies: ['usd', 'eur', 'gbp'] } });
  });

  it('normalizes and saves preferences', async () => {
    const store = useCurrencyStore();

    await store.savePreferences(['usd', 'EUR', 'gbp', 'gbp']);
    expect(api.put).toHaveBeenCalledTimes(1);
    expect(store.selected).toEqual(['USD', 'EUR', 'GBP']);
  });

  it('computes rate deltas and trends', () => {
    const store = useCurrencyStore();
    store.selected = ['USD'];
    store.currency = {
      date: '01/01/2025',
      rates: { USD: 91 },
      previous: { date: '31/12/2024', rates: { USD: 90 } }
    };

    const rows = store.ratesRows;
    expect(rows[0].delta).toBe(1);
    expect(rows[0].trend).toBe('up');
  });
});
