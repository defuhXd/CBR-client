export type Rates = Record<string, number | null>;

export type CurrencyResponse = {
  date: string; // dd/MM/yyyy
  rates: Rates;
  previous: {
    date: string;
    rates: Rates;
  };
};

export type HistoryItem = {
  timestamp: string; // ISO
  ip: string;
  rates: Record<string, number>;
};

export type HistoryResponse = {
  clientId: string;
  items: HistoryItem[];
};

export type PreferencesResponse = {
  clientId: string;
  currencies: string[];
};

export type CurrencyInfo = {
  code: string;
  name: string;
  nominal: number;
};

export type CurrenciesResponse = {
  date: string;
  currencies: CurrencyInfo[];
};
