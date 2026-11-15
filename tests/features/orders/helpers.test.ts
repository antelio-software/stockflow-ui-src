import {
  JP_POSTAL_CODE_PATTERN,
  getTranslatedOrDefault,
  transformNumber,
} from '../../../src/features/orders/form/helpers';

// ─── transformNumber ──────────────────────────────────────

describe('transformNumber', () => {
  it('An empty string is converted to undefined', () => {
    expect(transformNumber(undefined, '')).toBeUndefined();
  });

  it('null is converted to undefined', () => {
    expect(transformNumber(undefined, null)).toBeUndefined();
  });

  it('undefined is converted to undefined', () => {
    expect(transformNumber(undefined, undefined)).toBeUndefined();
  });

  it('A whitespace string is converted to undefined', () => {
    expect(transformNumber(undefined, '  ')).toBeUndefined();
  });

  it('A numeric string is converted to a number', () => {
    expect(transformNumber(undefined, '123')).toBe(123);
  });

  it('A decimal string is converted to a number', () => {
    expect(transformNumber(undefined, '12.5')).toBe(12.5);
  });

  it('A numeric string with surrounding whitespace is trimmed and converted', () => {
    expect(transformNumber(undefined, ' 42 ')).toBe(42);
  });

  it('Non-numeric text is converted to undefined', () => {
    expect(transformNumber(undefined, 'abc')).toBeUndefined();
  });

  it('A number type is returned as is', () => {
    expect(transformNumber(undefined, 100)).toBe(100);
  });

  it('NaN (number type) is converted to undefined', () => {
    expect(transformNumber(undefined, Number.NaN)).toBeUndefined();
  });

  it('0 is returned as is', () => {
    expect(transformNumber(undefined, 0)).toBe(0);
  });

  it('A negative number is returned as is', () => {
    expect(transformNumber(undefined, -5)).toBe(-5);
  });

  it('Unexpected types such as boolean are converted to undefined', () => {
    expect(transformNumber(undefined, true)).toBeUndefined();
  });
});

// ─── JP_POSTAL_CODE_PATTERN ──────────────────────────────

describe('JP_POSTAL_CODE_PATTERN', () => {
  it('Matches a 7-digit consecutive postal code', () => {
    expect(JP_POSTAL_CODE_PATTERN.test('1234567')).toBe(true);
  });

  it('Matches a hyphenated postal code (XXX-XXXX)', () => {
    expect(JP_POSTAL_CODE_PATTERN.test('123-4567')).toBe(true);
  });

  it('Does not match if there are too few digits', () => {
    expect(JP_POSTAL_CODE_PATTERN.test('123456')).toBe(false);
  });

  it('Does not match if there are too many digits', () => {
    expect(JP_POSTAL_CODE_PATTERN.test('12345678')).toBe(false);
  });

  it('Does not match if the hyphen position is invalid', () => {
    expect(JP_POSTAL_CODE_PATTERN.test('1234-567')).toBe(false);
  });

  it('Does not match if it contains letters', () => {
    expect(JP_POSTAL_CODE_PATTERN.test('123-abcd')).toBe(false);
  });
});

// ─── getTranslatedOrDefault ──────────────────────────────

describe('getTranslatedOrDefault', () => {
  it('If a translation exists for the translation key, return that value', () => {
    const t = ((key: string) => (key === 'some.key' ? 'Translated' : key)) as Parameters<
      typeof getTranslatedOrDefault
    >[0];
    expect(getTranslatedOrDefault(t, 'some.key', 'Default')).toBe('Translated');
  });

  it('If the translation key is returned as is, return the default value', () => {
    const t = ((key: string) => key) as Parameters<typeof getTranslatedOrDefault>[0];
    expect(getTranslatedOrDefault(t, 'unknown.key', 'Default')).toBe('Default');
  });
});
