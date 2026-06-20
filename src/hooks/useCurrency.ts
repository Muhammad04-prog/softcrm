import { useAppStore } from '../store/useAppStore';

export const EXCHANGE_RATES = {
  TJS: 1.0,
  USD: 0.093,
  RUB: 8.4,
};

export const CURRENCY_SYMBOLS = {
  TJS: 'TJS',
  USD: '$',
  RUB: '₽',
};

export function formatCurrencyValue(amount: number, currency: 'TJS' | 'USD' | 'RUB'): string {
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === 'USD') {
    return `$${formatted}`;
  } else if (currency === 'RUB') {
    return `${formatted} ₽`;
  } else {
    return `${formatted} TJS`;
  }
}

export function useCurrency() {
  const currency = useAppStore((state) => state.currency);

  const convert = (amountInTJS: number): number => {
    return amountInTJS * EXCHANGE_RATES[currency];
  };

  const formatCurrency = (amountInTJS: number): string => {
    const converted = convert(amountInTJS);
    return formatCurrencyValue(converted, currency);
  };

  return {
    currency,
    exchangeRate: EXCHANGE_RATES[currency],
    currencySymbol: CURRENCY_SYMBOLS[currency],
    convert,
    formatCurrency,
  };
}
