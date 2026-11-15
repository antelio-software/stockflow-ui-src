import { normalizeCsvNumericLikeValue, parseCsvRows } from '../../../src/shared/utils/csvUtil';

describe('parseCsvRows', () => {
  it('should parse simple comma-separated CSV', () => {
    const result = parseCsvRows('a,b,c\n1,2,3');
    expect(result).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3'],
    ]);
  });

  it('should parse tab-separated CSV when no commas present', () => {
    const result = parseCsvRows('a\tb\tc\n1\t2\t3');
    expect(result).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3'],
    ]);
  });

  it('should handle quoted fields', () => {
    const result = parseCsvRows('"hello, world",b,c');
    expect(result).toEqual([['hello, world', 'b', 'c']]);
  });

  it('should handle escaped quotes', () => {
    const result = parseCsvRows('"he said ""hi""",b');
    expect(result).toEqual([['he said "hi"', 'b']]);
  });

  it('should handle CRLF line endings', () => {
    const result = parseCsvRows('a,b\r\n1,2');
    expect(result).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('should handle empty input', () => {
    const result = parseCsvRows('');
    expect(result).toEqual([]);
  });

  it('should pad rows to header length when padToHeader is true', () => {
    const result = parseCsvRows('a,b,c\n1', { padToHeader: true });
    expect(result).toEqual([
      ['a', 'b', 'c'],
      ['1', '', ''],
    ]);
  });

  it('should not pad when padToHeader is false', () => {
    const result = parseCsvRows('a,b,c\n1');
    expect(result).toEqual([['a', 'b', 'c'], ['1']]);
  });

  it('should use explicit delimiter', () => {
    const result = parseCsvRows('a|b|c\n1|2|3', { delimiter: '|' });
    expect(result).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3'],
    ]);
  });
});

describe('normalizeCsvNumericLikeValue', () => {
  it('should return trimmed value for normal input', () => {
    expect(normalizeCsvNumericLikeValue('  hello  ')).toBe('hello');
  });

  it('should strip leading = and surrounding quotes', () => {
    expect(normalizeCsvNumericLikeValue('="12345"')).toBe('12345');
    expect(normalizeCsvNumericLikeValue("='12345'")).toBe('12345');
  });

  it('should strip leading = without quotes', () => {
    expect(normalizeCsvNumericLikeValue('=12345')).toBe('12345');
  });

  it('should strip leading single quote', () => {
    expect(normalizeCsvNumericLikeValue("'12345")).toBe('12345');
  });

  it('should handle empty string', () => {
    expect(normalizeCsvNumericLikeValue('')).toBe('');
  });
});
