import { FormUtil } from '../../src/utils/formUtil';

describe('FormUtil', () => {
  describe('parseOptionalString', () => {
    it('should return trimmed string for valid input', () => {
      expect(FormUtil.parseOptionalString('hello')).toBe('hello');
    });

    it('should trim whitespace', () => {
      expect(FormUtil.parseOptionalString('  hello  ')).toBe('hello');
    });

    it('should return undefined for empty string', () => {
      expect(FormUtil.parseOptionalString('')).toBeUndefined();
    });

    it('should return undefined for whitespace-only string', () => {
      expect(FormUtil.parseOptionalString('   ')).toBeUndefined();
    });

    it('should return undefined for undefined', () => {
      expect(FormUtil.parseOptionalString(undefined)).toBeUndefined();
    });
  });

  describe('parseOptionalNumber', () => {
    it('should return number for numeric string', () => {
      expect(FormUtil.parseOptionalNumber('42')).toBe(42);
    });

    it('should return number for number input', () => {
      expect(FormUtil.parseOptionalNumber(42)).toBe(42);
    });

    it('should return undefined for empty string', () => {
      expect(FormUtil.parseOptionalNumber('')).toBeUndefined();
    });

    it('should return undefined for undefined', () => {
      expect(FormUtil.parseOptionalNumber(undefined)).toBeUndefined();
    });

    it('should return undefined for NaN number', () => {
      expect(FormUtil.parseOptionalNumber(Number.NaN)).toBeUndefined();
    });

    it('should return undefined for non-numeric string', () => {
      expect(FormUtil.parseOptionalNumber('abc')).toBeUndefined();
    });

    it('should handle float strings', () => {
      expect(FormUtil.parseOptionalNumber('3.14')).toBe(3.14);
    });

    it('should handle zero', () => {
      expect(FormUtil.parseOptionalNumber(0)).toBe(0);
      expect(FormUtil.parseOptionalNumber('0')).toBe(0);
    });
  });

  describe('assignOptionalString', () => {
    it('should assign trimmed value to DTO', () => {
      const dto: { name?: string } = {};
      FormUtil.assignOptionalString(dto, 'name', '  hello  ');
      expect(dto.name).toBe('hello');
    });

    it('should not assign if value is empty', () => {
      const dto: { name?: string } = {};
      FormUtil.assignOptionalString(dto, 'name', '');
      expect(dto.name).toBeUndefined();
    });

    it('should not assign if value is undefined', () => {
      const dto: { name?: string } = {};
      FormUtil.assignOptionalString(dto, 'name', undefined);
      expect(dto.name).toBeUndefined();
    });
  });

  describe('assignOptionalNumber', () => {
    it('should assign parsed number to DTO', () => {
      const dto: { count?: number } = {};
      FormUtil.assignOptionalNumber(dto, 'count', '42');
      expect(dto.count).toBe(42);
    });

    it('should not assign if value is empty', () => {
      const dto: { count?: number } = {};
      FormUtil.assignOptionalNumber(dto, 'count', '');
      expect(dto.count).toBeUndefined();
    });

    it('should not assign if value is NaN string', () => {
      const dto: { count?: number } = {};
      FormUtil.assignOptionalNumber(dto, 'count', 'abc');
      expect(dto.count).toBeUndefined();
    });
  });
});
