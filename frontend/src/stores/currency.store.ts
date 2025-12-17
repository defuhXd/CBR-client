import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { DateTime } from 'luxon';
import { api } from '../shared/api';
import type { CurrencyInfo, CurrencyResponse, HistoryItem, PreferencesResponse } from '../lib/types';

const DEFAULT_CODES = ['USD', 'EUR', 'CNY'];

export type RateRow = {
  code: string;
  today: number | null;
  prev: number | null;
  delta: number | null;
  trend: 'up' | 'down' | 'flat' | 'none';
};

function normalizeCodes(codes: string[]): string[] {
  const set = new Set<string>();
  const out: string[] = [];
  for (const c of codes) {
    const code = c.trim().toUpperCase();
    if (!code || set.has(code)) continue;
    set.add(code);
    out.push(code);
  }
  return out;
}

export const useCurrencyStore = defineStore('currency', () => {
  const catalog = ref<CurrencyInfo[]>([]);
  const selected = ref<string[]>([...DEFAULT_CODES]);
  const currency = ref<CurrencyResponse | null>(null);
  const history = ref<HistoryItem[]>([]);

  const loading = ref({
    init: false,
    catalog: false,
    preferences: false,
    currency: false,
    history: false,
    save: false
  });

  const error = ref<string | null>(null);

  const selectedSafe = computed(() => (selected.value.length ? normalizeCodes(selected.value) : DEFAULT_CODES));
  const selectedSet = computed(() => new Set(selectedSafe.value));

  const publishedInfo = computed(() => {
    if (!currency.value) return null;
    return {
      date: currency.value.date,
      prevDate: currency.value.previous.date
    };
  });

  const ratesRows = computed<RateRow[]>(() => {
    const payload = currency.value;
    if (!payload) return [];

    return selectedSafe.value.map((code) => {
      const today = payload?.rates?.[code] ?? null;
      const prev = payload?.previous?.rates?.[code] ?? null;

      const delta =
        typeof today === 'number' && typeof prev === 'number'
          ? Number((today - prev).toFixed(4))
          : null;

      const trend: RateRow['trend'] =
        delta === null ? 'none' : delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';

      return { code, today, prev, delta, trend };
    });
  });

  const isBusy = computed(() => Object.values(loading.value).some(Boolean));

  async function init() {
    loading.value.init = true;
    error.value = null;

    await loadPreferences();
    await Promise.allSettled([loadCatalog(), fetchCurrency()]);
    await loadHistory();

    loading.value.init = false;
  }

  async function loadCatalog() {
    loading.value.catalog = true;
    try {
      const { data } = await api.get('/currencies');
      const list: CurrencyInfo[] = Array.isArray(data?.currencies)
        ? data.currencies
        : Array.isArray(data)
          ? data
          : data?.items ?? [];

      const seen = new Set<string>();
      catalog.value = list
        .map((x) => ({
          code: String(x.code).toUpperCase(),
          name: String(x.name ?? x.code),
          nominal: Number(x.nominal) || 1
        }))
        .filter((x) => {
          if (seen.has(x.code)) return false;
          seen.add(x.code);
          return true;
        })
        .sort((a, b) => a.code.localeCompare(b.code));
    } catch (e: any) {
      error.value = e?.response?.data?.error ?? 'Не удалось загрузить справочник валют';
    } finally {
      loading.value.catalog = false;
    }
  }

  async function loadPreferences() {
    loading.value.preferences = true;
    try {
      const { data } = await api.get<PreferencesResponse>('/preferences');
      const currencies = normalizeCodes(data?.currencies ?? []);
      selected.value = currencies.length ? currencies : DEFAULT_CODES;
    } catch {
      selected.value = normalizeCodes(selected.value);
    } finally {
      loading.value.preferences = false;
    }
  }

  async function savePreferences(next: string[]) {
    loading.value.save = true;
    error.value = null;
    const unique = normalizeCodes(next);
    try {
      const { data } = await api.put<PreferencesResponse>('/preferences', { currencies: unique });
      const saved = normalizeCodes(data?.currencies ?? unique);
      selected.value = saved.length ? saved : DEFAULT_CODES;
      await fetchCurrency();
      await loadHistory();
    } catch (e: any) {
      error.value = e?.response?.data?.error ?? 'Не удалось сохранить настройки';
      throw e;
    } finally {
      loading.value.save = false;
    }
  }

  async function fetchCurrency() {
    loading.value.currency = true;
    error.value = null;
    try {
      const { data } = await api.get<CurrencyResponse>('/currency');
      currency.value = data;
    } catch (e: any) {
      error.value = e?.response?.data?.error ?? 'Не удалось получить курсы валют';
      currency.value = null;
      throw e;
    } finally {
      loading.value.currency = false;
    }
  }

  async function loadHistory() {
    loading.value.history = true;
    try {
      const { data } = await api.get('/history');
      const items: HistoryItem[] = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
      history.value = items;
    } catch {
      history.value = [];
    } finally {
      loading.value.history = false;
    }
  }

  function formatIso(ts: string) {
    const dt = DateTime.fromISO(ts);
    return dt.isValid ? dt.toFormat('dd.LL.yyyy HH:mm:ss') : ts;
  }

  return {
    catalog,
    selected,
    currency,
    history,
    loading,
    error,
    selectedSafe,
    selectedSet,
    ratesRows,
    publishedInfo,
    isBusy,
    init,
    loadCatalog,
    loadPreferences,
    savePreferences,
    fetchCurrency,
    loadHistory,
    formatIso
  };
});
