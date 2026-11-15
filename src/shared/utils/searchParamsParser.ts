type StringMap = Partial<Record<string, string | undefined>>;

export type ParamParser<TValue> = (value: string | undefined) => TValue;

export const parseBooleanParam: ParamParser<boolean | undefined> = (value) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
};

interface NumberParseOptions {
  fallback?: number;
}

export const parseNumberParam =
  ({ fallback }: NumberParseOptions = {}): ParamParser<number | undefined> =>
  (value) => {
    if (value === undefined || value === '') {
      return fallback;
    }
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) {
      return fallback;
    }
    return parsed;
  };

export const parseStringParam: ParamParser<string | undefined> = (value) =>
  value === undefined || value === '' ? undefined : value;

type ParserMap<T> = Partial<{ [K in keyof T]: ParamParser<T[K]> }>;

/**
 * Declarative utility for transforming URL search params into typed search conditions.
 */
export const createSearchParamsParser = <T extends object>(
  defaults: () => T,
  parserMap: ParserMap<T> = {},
) => {
  return (params: StringMap): T => {
    const result = defaults();

    for (const [rawKey, rawValue] of Object.entries(params)) {
      if (!(rawKey in result)) continue;
      const key = rawKey as keyof T;
      const parser = parserMap[key];

      if (parser) {
        const parsed = parser(rawValue);
        if (parsed !== undefined) {
          result[key] = parsed;
        }
        continue;
      }

      if (rawValue !== undefined) {
        result[key] = rawValue as unknown as T[typeof key];
      }
    }

    return result;
  };
};
