import { CurrencyUtil } from '../../src/utils/currencyUtil';

describe('CurrencyUtil', () => {
  describe('format', () => {
    it('should format positive integer as JPY', () => {
      expect(CurrencyUtil.format(1234)).toBe('\u00a51,234');
    });

    it('should format zero as JPY', () => {
      expect(CurrencyUtil.format(0)).toBe('\u00a50');
    });

    it('should format negative value as JPY', () => {
      expect(CurrencyUtil.format(-500)).toBe('\u00a5-500');
    });

    it('should format large number with commas', () => {
      expect(CurrencyUtil.format(1234567)).toBe('\u00a51,234,567');
    });

    it('should return "-" for null', () => {
      expect(CurrencyUtil.format(null)).toBe('-');
    });

    it('should return "-" for undefined', () => {
      expect(CurrencyUtil.format(undefined)).toBe('-');
    });

    it('should format USD with en-US locale', () => {
      const result = CurrencyUtil.format(1234.56, 'USD', 'en-US');
      expect(result).toBe('$1,234.56');
    });

    it('should format EUR with en-US locale', () => {
      const result = CurrencyUtil.format(1234.56, 'EUR', 'en-US');
      expect(result).toBe('\u20ac1,234.56');
    });
  });

  describe('formatParts', () => {
    it('should split JPY symbol and formatted value', () => {
      const result = CurrencyUtil.formatParts(1234);
      expect(result.symbol).toBe('\u00a5');
      expect(result.value).toBe('1,234');
    });

    it('should handle zero', () => {
      const result = CurrencyUtil.formatParts(0);
      expect(result.symbol).toBe('\u00a5');
      expect(result.value).toBe('0');
    });

    it('should return empty symbol and "-" for null', () => {
      const result = CurrencyUtil.formatParts(null);
      expect(result.symbol).toBe('');
      expect(result.value).toBe('-');
    });

    it('should return empty symbol and "-" for undefined', () => {
      const result = CurrencyUtil.formatParts(undefined);
      expect(result.symbol).toBe('');
      expect(result.value).toBe('-');
    });

    it('should split USD symbol and formatted value', () => {
      const result = CurrencyUtil.formatParts(1234.56, 'USD', 'en-US');
      expect(result.symbol).toBe('$');
      expect(result.value).toBe('1,234.56');
    });
  });

  describe('formatter caching', () => {
    it('should return consistent results across multiple calls', () => {
      expect(CurrencyUtil.format(100)).toBe(CurrencyUtil.format(100));
      expect(CurrencyUtil.format(999, 'USD', 'en-US')).toBe(
        CurrencyUtil.format(999, 'USD', 'en-US'),
      );
    });
  });
});
