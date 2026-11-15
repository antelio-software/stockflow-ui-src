import { isCaseShippingFlag } from '../../../src/shared/parts/ItemImage';

describe('isCaseShippingFlag', () => {
  it('returns true for boolean true', () => {
    expect(isCaseShippingFlag(true)).toBe(true);
  });

  it('returns true for "true" / "TRUE" / " True " (case & whitespace insensitive)', () => {
    expect(isCaseShippingFlag('true')).toBe(true);
    expect(isCaseShippingFlag('TRUE')).toBe(true);
    expect(isCaseShippingFlag(' True ')).toBe(true);
  });

  it('returns true for "1" and number 1', () => {
    expect(isCaseShippingFlag('1')).toBe(true);
    expect(isCaseShippingFlag(1)).toBe(true);
  });

  it('returns false for boolean false', () => {
    expect(isCaseShippingFlag(false)).toBe(false);
  });

  it('returns false for "false" / "0" / arbitrary strings', () => {
    expect(isCaseShippingFlag('false')).toBe(false);
    expect(isCaseShippingFlag('0')).toBe(false);
    expect(isCaseShippingFlag('yes')).toBe(false);
    expect(isCaseShippingFlag('')).toBe(false);
  });

  it('returns false for null / undefined', () => {
    expect(isCaseShippingFlag(null)).toBe(false);
    expect(isCaseShippingFlag(undefined)).toBe(false);
  });

  it('returns false for number 0 / other numbers', () => {
    expect(isCaseShippingFlag(0)).toBe(false);
    expect(isCaseShippingFlag(2)).toBe(false);
  });
});
