import { normalizeReturnToPath } from '../../src/features/auth/returnTo';

describe('normalizeReturnToPath', () => {
  it('should return normalized relative path with search and hash', () => {
    expect(normalizeReturnToPath('/settings/shops?shop=abc#billing')).toBe(
      '/settings/shops?shop=abc#billing',
    );
  });

  it('should return root path as-is', () => {
    expect(normalizeReturnToPath('/')).toBe('/');
  });

  it('should reject protocol-relative URL', () => {
    expect(normalizeReturnToPath('//evil.example.com')).toBeNull();
  });

  it('should reject absolute external URL', () => {
    expect(normalizeReturnToPath('https://evil.example.com/path')).toBeNull();
  });

  it('should reject non-path value', () => {
    expect(normalizeReturnToPath('settings/shops')).toBeNull();
  });

  it('should reject malformed path', () => {
    expect(normalizeReturnToPath('/%')).toBeNull();
  });

  it('should return null when value is empty', () => {
    expect(normalizeReturnToPath('')).toBeNull();
    expect(normalizeReturnToPath(null)).toBeNull();
    expect(normalizeReturnToPath(undefined)).toBeNull();
  });
});
