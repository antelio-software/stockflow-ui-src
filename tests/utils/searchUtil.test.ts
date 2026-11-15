import { SearchUtil } from '../../src/utils/searchUtil';

// Only test pure functions, not API-calling methods
describe('SearchUtil', () => {
  describe('buildSearchParams', () => {
    it('should convert values to strings', () => {
      const result = SearchUtil.buildSearchParams({ name: 'test', count: 5 });
      expect(result).toEqual({ name: 'test', count: '5' });
    });

    it('should filter out undefined values', () => {
      const result = SearchUtil.buildSearchParams({ name: 'test', extra: undefined });
      expect(result).toEqual({ name: 'test' });
    });

    it('should filter out null values', () => {
      const result = SearchUtil.buildSearchParams({ name: 'test', extra: null });
      expect(result).toEqual({ name: 'test' });
    });

    it('should filter out empty string values', () => {
      const result = SearchUtil.buildSearchParams({ name: 'test', extra: '' });
      expect(result).toEqual({ name: 'test' });
    });

    it('should include boolean values', () => {
      const result = SearchUtil.buildSearchParams({ active: true, deleted: false });
      expect(result).toEqual({ active: 'true', deleted: 'false' });
    });

    it('should return empty object for all-empty input', () => {
      const result = SearchUtil.buildSearchParams({ a: undefined, b: null, c: '' });
      expect(result).toEqual({});
    });
  });

  describe('buildApiQueryString', () => {
    it('should build query string with ? prefix', () => {
      const result = SearchUtil.buildApiQueryString({ name: 'test' });
      expect(result).toBe('?name=test');
    });

    it('should handle multiple params', () => {
      const result = SearchUtil.buildApiQueryString({ name: 'test', page: 1 });
      expect(result).toContain('name=test');
      expect(result).toContain('page=1');
      expect(result.startsWith('?')).toBe(true);
    });

    it('should return empty string when all values are empty', () => {
      const result = SearchUtil.buildApiQueryString({ a: undefined, b: null, c: '' });
      expect(result).toBe('');
    });
  });
});
