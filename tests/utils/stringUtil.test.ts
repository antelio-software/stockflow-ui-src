import { StringUtil } from '../../src/utils/stringUtil';

describe('StringUtil', () => {
  describe('snakeToCamelCase', () => {
    it('should convert snake_case to camelCase', () => {
      expect(StringUtil.snakeToCamelCase('hello_world')).toBe('helloWorld');
    });

    it('should handle multiple underscores', () => {
      expect(StringUtil.snakeToCamelCase('foo_bar_baz')).toBe('fooBarBaz');
    });

    it('should return same string if already camelCase', () => {
      expect(StringUtil.snakeToCamelCase('helloWorld')).toBe('helloWorld');
    });

    it('should handle empty string', () => {
      expect(StringUtil.snakeToCamelCase('')).toBe('');
    });

    it('should handle single word', () => {
      expect(StringUtil.snakeToCamelCase('hello')).toBe('hello');
    });
  });

  describe('toWide', () => {
    it('should return undefined for null/undefined', () => {
      expect(StringUtil.toWide(null as unknown as undefined)).toBeNull();
      expect(StringUtil.toWide(undefined)).toBeUndefined();
    });

    it('should return ASCII input unchanged', () => {
      expect(StringUtil.toWide('ABC123')).toBe('ABC123');
      expect(StringUtil.toWide('A B')).toBe('A B');
      expect(StringUtil.toWide('(test)~')).toBe('(test)~');
    });

    it('should return empty string unchanged', () => {
      expect(StringUtil.toWide('')).toBe('');
    });
  });

  describe('truncateText', () => {
    it('should return empty string for null/undefined', () => {
      expect(StringUtil.truncateText(null)).toBe('');
      expect(StringUtil.truncateText(undefined)).toBe('');
    });

    it('should not truncate text shorter than maxLength', () => {
      expect(StringUtil.truncateText('short', 40)).toBe('short');
    });

    it('should truncate text longer than maxLength and add ellipsis', () => {
      const longText = 'a'.repeat(50);
      const result = StringUtil.truncateText(longText, 40);
      expect(result).toBe(`${'a'.repeat(40)}...`);
      expect(result.length).toBe(43);
    });

    it('should use default maxLength of 40', () => {
      const exactLength = 'a'.repeat(40);
      expect(StringUtil.truncateText(exactLength)).toBe(exactLength);

      const overLength = 'a'.repeat(41);
      expect(StringUtil.truncateText(overLength)).toBe(`${'a'.repeat(40)}...`);
    });
  });
});
