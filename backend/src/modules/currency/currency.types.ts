export type Rates = Record<string, number | null>;

export interface CurrencyResponse {
  date: string; // DD/MM/YYYY
  rates: Rates;
  previous: {
    date: string; // DD/MM/YYYY
    rates: Rates;
  };
}

export interface CurrencyInfo {
  code: string;
  name: string;
  nominal: number;
}
