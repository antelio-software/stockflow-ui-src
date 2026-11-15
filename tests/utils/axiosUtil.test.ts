import { getErrorIdFromApiError, getErrorMessage, isApiError } from '../../src/utils/axiosUtil';

describe('isApiError', () => {
  it('should return true for object with message string', () => {
    expect(isApiError({ message: 'error' })).toBe(true);
  });

  it('should return false for null', () => {
    expect(isApiError(null)).toBe(false);
  });

  it('should return false for string', () => {
    expect(isApiError('error')).toBe(false);
  });

  it('should return false for object without message', () => {
    expect(isApiError({ code: 500 })).toBe(false);
  });

  it('should return false for object with non-string message', () => {
    expect(isApiError({ message: 123 })).toBe(false);
  });
});

describe('getErrorMessage', () => {
  it('should return message from ApiError-like object', () => {
    expect(getErrorMessage({ message: 'api error' })).toBe('api error');
  });

  it('should return message from Error instance', () => {
    expect(getErrorMessage(new Error('native error'))).toBe('native error');
  });

  it('should return string directly', () => {
    expect(getErrorMessage('string error')).toBe('string error');
  });

  it('should return fallback for unknown types', () => {
    expect(getErrorMessage(42)).toBe('An unexpected error occurred');
  });

  it('should return custom fallback', () => {
    expect(getErrorMessage(42, 'custom fallback')).toBe('custom fallback');
  });
});

describe('getErrorIdFromApiError', () => {
  it('should extract errorId from originalError.response.data array', () => {
    const error = {
      originalError: {
        response: {
          data: [{ errorId: 'MASTER_002' }],
        },
      },
    };
    expect(getErrorIdFromApiError(error)).toBe('MASTER_002');
  });

  it('should extract errorId from originalError.response.data object', () => {
    const error = {
      originalError: {
        response: {
          data: { errorId: 'ERR_001' },
        },
      },
    };
    expect(getErrorIdFromApiError(error)).toBe('ERR_001');
  });

  it('should extract code from errors array', () => {
    const error = {
      errors: [{ error: { code: 'CODE_001', message: 'msg', type: 'type' } }],
    };
    expect(getErrorIdFromApiError(error)).toBe('CODE_001');
  });

  it('should return undefined for unrecognized error shape', () => {
    expect(getErrorIdFromApiError({})).toBeUndefined();
    expect(getErrorIdFromApiError(null)).toBeUndefined();
    expect(getErrorIdFromApiError('string')).toBeUndefined();
  });
});
