import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
  parseStringParam,
} from '../../../src/shared/utils/searchParamsParser';

describe('parseBooleanParam', () => {
  it('should parse "true"', () => {
    expect(parseBooleanParam('true')).toBe(true);
  });

  it('should parse "false"', () => {
    expect(parseBooleanParam('false')).toBe(false);
  });

  it('should return undefined for undefined', () => {
    expect(parseBooleanParam(undefined)).toBeUndefined();
  });

  it('should return undefined for garbage', () => {
    expect(parseBooleanParam('yes')).toBeUndefined();
    expect(parseBooleanParam('')).toBeUndefined();
  });
});

describe('parseNumberParam', () => {
  it('should parse valid number string', () => {
    const parser = parseNumberParam();
    expect(parser('42')).toBe(42);
  });

  it('should return undefined for undefined', () => {
    const parser = parseNumberParam();
    expect(parser(undefined)).toBeUndefined();
  });

  it('should return undefined for empty string', () => {
    const parser = parseNumberParam();
    expect(parser('')).toBeUndefined();
  });

  it('should return undefined for NaN', () => {
    const parser = parseNumberParam();
    expect(parser('abc')).toBeUndefined();
  });

  it('should return fallback for undefined', () => {
    const parser = parseNumberParam({ fallback: 10 });
    expect(parser(undefined)).toBe(10);
  });

  it('should return fallback for NaN', () => {
    const parser = parseNumberParam({ fallback: 10 });
    expect(parser('abc')).toBe(10);
  });
});

describe('parseStringParam', () => {
  it('should return string value', () => {
    expect(parseStringParam('hello')).toBe('hello');
  });

  it('should return undefined for undefined', () => {
    expect(parseStringParam(undefined)).toBeUndefined();
  });

  it('should return undefined for empty string', () => {
    expect(parseStringParam('')).toBeUndefined();
  });
});

describe('createSearchParamsParser', () => {
  it('should parse params with defaults and custom parsers', () => {
    interface SearchConditions {
      name: string | undefined;
      page: number | undefined;
      active: boolean | undefined;
    }

    const parse = createSearchParamsParser<SearchConditions>(
      () => ({ name: undefined, page: undefined, active: undefined }),
      {
        page: parseNumberParam(),
        active: parseBooleanParam,
      },
    );

    const result = parse({ name: 'test', page: '2', active: 'true' });
    expect(result).toEqual({ name: 'test', page: 2, active: true });
  });

  it('should use defaults for missing params', () => {
    const parse = createSearchParamsParser(() => ({ name: 'default', count: 10 }));

    const result = parse({});
    expect(result).toEqual({ name: 'default', count: 10 });
  });

  it('should ignore unknown keys', () => {
    const parse = createSearchParamsParser(() => ({ name: undefined as string | undefined }));

    const result = parse({ name: 'test', unknown: 'value' });
    expect(result).toEqual({ name: 'test' });
  });
});
