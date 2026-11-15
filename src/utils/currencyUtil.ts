const formatters = new Map<string, Intl.NumberFormat>();

const getFormatter = (currency: string, locale: string): Intl.NumberFormat => {
  const key = `${locale}:${currency}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
    formatters.set(key, formatter);
  }
  return formatter;
};

const buildCurrencyString = (parts: Intl.NumberFormatPart[]): string => {
  const symbol = parts.find((p) => p.type === 'currency')?.value ?? '';
  const rest = parts
    .filter((p) => p.type !== 'currency')
    .map((p) => p.value)
    .join('');
  return symbol + rest;
};

export const CurrencyUtil = {
  format: (value: number | null | undefined, currency = 'JPY', locale = 'en-US'): string => {
    if (value === null || value === undefined) return '-';
    const parts = getFormatter(currency, locale).formatToParts(value);
    return buildCurrencyString(parts);
  },

  formatParts: (
    value: number | null | undefined,
    currency = 'JPY',
    locale = 'en-US',
  ): { symbol: string; value: string } => {
    if (value === null || value === undefined) return { symbol: '', value: '-' };
    const parts = getFormatter(currency, locale).formatToParts(value);
    const symbol = parts.find((p) => p.type === 'currency')?.value ?? '';
    const rest = parts
      .filter((p) => p.type !== 'currency')
      .map((p) => p.value)
      .join('');
    return { symbol, value: rest };
  },
};
