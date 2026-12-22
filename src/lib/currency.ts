import { CurrencyCode, DisplayCurrency } from "@/types/market";

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; name: string; locale: string; flag: string }
> = {
  USD: { symbol: "$", name: "US Dollar", locale: "en-US", flag: "🇺🇸" },
  INR: { symbol: "₹", name: "Indian Rupee", locale: "en-IN", flag: "🇮🇳" },
  EUR: { symbol: "€", name: "Euro", locale: "de-DE", flag: "🇪🇺" },
  GBP: { symbol: "£", name: "British Pound", locale: "en-GB", flag: "🇬🇧" },
  JPY: { symbol: "¥", name: "Japanese Yen", locale: "ja-JP", flag: "🇯🇵" },
  AED: { symbol: "AED ", name: "UAE Dirham", locale: "en-AE", flag: "🇦🇪" },
  SGD: { symbol: "S$", name: "Singapore Dollar", locale: "en-SG", flag: "🇸🇬" },
  AUD: { symbol: "A$", name: "Australian Dollar", locale: "en-AU", flag: "🇦🇺" },
  CHF: { symbol: "CHF ", name: "Swiss Franc", locale: "de-CH", flag: "🇨🇭" },
  HKD: { symbol: "HK$", name: "Hong Kong Dollar", locale: "en-HK", flag: "🇭🇰" },
  SAR: { symbol: "SAR ", name: "Saudi Riyal", locale: "en-SA", flag: "🇸🇦" },
};

// Default fallback FX rates relative to 1 USD
export const DEFAULT_FX_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  INR: 85.2,
  EUR: 0.95,
  GBP: 0.79,
  JPY: 156.5,
  AED: 3.67,
  SGD: 1.35,
  AUD: 1.59,
  CHF: 0.89,
  HKD: 7.77,
  SAR: 3.75,
};

export const SELECTABLE_CURRENCIES: Array<{
  code: DisplayCurrency;
  label: string;
  flag: string;
}> = [
  { code: "NATIVE", label: "Native (Exchange)", flag: "🌐" },
  { code: "USD", label: "USD ($)", flag: "🇺🇸" },
  { code: "INR", label: "INR (₹)", flag: "🇮🇳" },
  { code: "EUR", label: "EUR (€)", flag: "🇪🇺" },
  { code: "GBP", label: "GBP (£)", flag: "🇬🇧" },
  { code: "JPY", label: "JPY (¥)", flag: "🇯🇵" },
  { code: "AED", label: "AED", flag: "🇦🇪" },
  { code: "SGD", label: "SGD (S$)", flag: "🇸🇬" },
  { code: "AUD", label: "AUD (A$)", flag: "🇦🇺" },
];

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: DisplayCurrency,
  fxRates: Record<string, number> = DEFAULT_FX_RATES
): { value: number; currency: CurrencyCode } {
  if (to === "NATIVE" || to === from) {
    return { value: amount, currency: from };
  }
  const fromRate = fxRates[from] || DEFAULT_FX_RATES[from] || 1;
  const toRate = fxRates[to] || DEFAULT_FX_RATES[to] || 1;
  const usdValue = amount / fromRate;
  return { value: usdValue * toRate, currency: to };
}

export function formatMoney(
  amount: number,
  fromCurrency: CurrencyCode,
  displayCurrency: DisplayCurrency = "NATIVE",
  fxRates: Record<string, number> = DEFAULT_FX_RATES
): string {
  const { value, currency } = convertAmount(
    amount,
    fromCurrency,
    displayCurrency,
    fxRates
  );
  const meta = CURRENCY_META[currency] || CURRENCY_META.USD;
  const decimals =
    currency === "JPY"
      ? value < 10
        ? 2
        : 0
      : value < 1
      ? 4
      : value < 10
      ? 3
      : 2;

  return (
    meta.symbol +
    value.toLocaleString(meta.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

export function formatBillions(
  billionsUsd: number,
  displayCurrency: DisplayCurrency = "USD",
  fxRates: Record<string, number> = DEFAULT_FX_RATES
): string {
  const target: CurrencyCode =
    displayCurrency === "NATIVE" ? "USD" : displayCurrency;
  const rate = fxRates[target] || DEFAULT_FX_RATES[target] || 1;
  const convertedBillions = billionsUsd * rate;
  const meta = CURRENCY_META[target] || CURRENCY_META.USD;

  if (target === "INR") {
    // Convert billions USD to Lakh Crore or Trillion INR
    const trillionInr = convertedBillions / 1000;
    if (trillionInr >= 1) {
      return `${meta.symbol}${trillionInr.toFixed(2)}T`;
    }
    return `${meta.symbol}${convertedBillions.toFixed(0)}B`;
  }

  if (convertedBillions >= 1000) {
    return `${meta.symbol}${(convertedBillions / 1000).toFixed(2)}T`;
  }
  if (convertedBillions >= 1) {
    return `${meta.symbol}${convertedBillions.toFixed(1)}B`;
  }
  return `${meta.symbol}${(convertedBillions * 1000).toFixed(0)}M`;
}
