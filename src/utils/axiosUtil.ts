import axios, { type AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
export const SHOPIFY_V2_REDIRECT_BASE_URL =
  import.meta.env.VITE_SHOPIFY_V2_AUTH_BASE_URL || BASE_URL;
const DEFAULT_TIMEOUT_MS = 60000;
const AUTH_LOGIN_PATH = '/auth/login';
const AUTH_LOGOUT_PATH = '/auth/logout';
const AUTHENTICATION_PAGE_PATH = '/authentication';
export const COMPANY_SUSPENDED_ERROR_ID = 'USER_AUTH_009';

export interface AppAxiosRequestConfig extends AxiosRequestConfig {
  skipUnauthorizedRedirect?: boolean;
}

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to automatically add CompanyCode header
axiosInstance.interceptors.request.use(
  async (config) => {
    // Prefer in-memory store value to avoid stale companyCode during rapid company switches.
    try {
      let companyCode: string | null | undefined;
      try {
        const { useAuthStore } = await import('../features/auth/store');
        companyCode = useAuthStore.getState().companyCode;
      } catch {
        // Fallback to persisted value when store import is unavailable.
      }

      if (!companyCode) {
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
          const { state } = JSON.parse(authStorage);
          companyCode = state?.companyCode;
        }
      }

      // Only add header if companyCode exists and not already set
      if (companyCode && !config.headers.CompanyCode) {
        config.headers.CompanyCode = companyCode;
      }
    } catch (error) {
      // Silently fail if storage is not available or parsing fails
      console.debug('Could not retrieve companyCode', error);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

let isHandlingUnauthorized = false;
let isHandlingSuspended = false;

const MAX_RETRY_COUNT = 2;
const RETRY_DELAY_MS = 1000;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const createAuthenticationRedirectUrl = (suspended: boolean) => {
  const params = new URLSearchParams({
    tab: 'signin',
  });
  const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (suspended) {
    params.set('suspended', 'true');
  }

  if (window.location.pathname !== AUTHENTICATION_PAGE_PATH) {
    params.set('returnTo', currentPath);
  }

  return `${AUTHENTICATION_PAGE_PATH}?${params.toString()}`;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AppAxiosRequestConfig & { _retryCount?: number };
    const requestUrl = originalRequest?.url ?? '';
    const skipUnauthorizedRedirect = originalRequest?.skipUnauthorizedRedirect === true;

    if (error.response?.status === 401) {
      if (skipUnauthorizedRedirect) {
        return Promise.reject(error);
      }

      if (requestUrl.includes(AUTH_LOGOUT_PATH)) {
        return Promise.reject(error);
      }

      const retryCount = originalRequest._retryCount ?? 0;
      if (retryCount < MAX_RETRY_COUNT && originalRequest) {
        originalRequest._retryCount = retryCount + 1;
        await delay(RETRY_DELAY_MS);
        try {
          return await axiosInstance(originalRequest);
        } catch (retryError) {
          if (!axios.isAxiosError(retryError) || retryError.response?.status !== 401) {
            return Promise.reject(retryError);
          }
        }
      }

      if (isHandlingUnauthorized) {
        return Promise.reject(error);
      }

      isHandlingUnauthorized = true;
      console.warn('401 Unauthorized: Session expired, redirecting to authentication page');

      try {
        try {
          const { useAuthStore } = await import('../features/auth/store');
          const logout = useAuthStore.getState().logout;
          await logout();
        } catch (logoutError) {
          console.warn('Logout flow failed after 401:', logoutError);
        }
      } finally {
        if (window.location.pathname !== AUTHENTICATION_PAGE_PATH) {
          window.location.href = AUTHENTICATION_PAGE_PATH;
        }
        isHandlingUnauthorized = false;
      }
    }

    if (error.response?.status === 403) {
      const errorId = getErrorIdFromErrorResponse(error.response.data);

      if (
        errorId !== COMPANY_SUSPENDED_ERROR_ID ||
        requestUrl.includes(AUTH_LOGIN_PATH) ||
        requestUrl.includes(AUTH_LOGOUT_PATH)
      ) {
        return Promise.reject(error);
      }

      if (isHandlingSuspended) {
        return Promise.reject(error);
      }

      isHandlingSuspended = true;
      console.warn('403 Forbidden: Company service suspended, redirecting to authentication page');

      try {
        const { useAuthStore } = await import('../features/auth/store');
        const logout = useAuthStore.getState().logout;
        await logout();
      } catch (logoutError) {
        console.warn('Logout flow failed after company suspension:', logoutError);
      } finally {
        window.location.href = createAuthenticationRedirectUrl(true);
        isHandlingSuspended = false;
      }
    }

    return Promise.reject(error);
  },
);

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  status: number;
  headers?: Record<string, string>;
}

export interface ApiErrorDetail {
  error: {
    message: string;
    type: string;
    code?: string;
  };
}

export interface ApiError extends Error {
  message: string;
  status?: number;
  errors?: ApiErrorDetail[];
}

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

const createRequest = async <T, D = unknown>(
  method: HttpMethod,
  url: string,
  data?: D,
  config?: AppAxiosRequestConfig,
): Promise<ApiResponse<T>> => {
  try {
    let response: AxiosResponse<T>;

    if (method === 'get' || method === 'delete') {
      response = await axiosInstance[method](url, config);
    } else {
      response = await axiosInstance[method](url, data, config);
    }

    return {
      data: response.data,
      status: response.status,
      headers: response.headers as Record<string, string>,
    };
  } catch (error) {
    throw await handleError(error as AxiosError);
  }
};

const tryParseBlobErrorData = async (data: unknown): Promise<unknown> => {
  if (!(data instanceof Blob)) {
    return data;
  }

  try {
    const text = await data.text();
    if (text.trim() === '') {
      return data;
    }

    return JSON.parse(text) as unknown;
  } catch {
    return data;
  }
};

const handleError = async (
  error: AxiosError<unknown>,
): Promise<ApiError & { originalError?: AxiosError<unknown> }> => {
  const status = error.response?.status || 500;
  const responseData = await tryParseBlobErrorData(error.response?.data);

  if (error.response != null) {
    error.response.data = responseData;
  }

  return {
    name: 'ApiError',
    message: extractMessage(responseData, error.message),
    status,
    errors: extractErrors(responseData),
    originalError: error,
  };
};

const extractMessage = (data: unknown, fallback: string): string => {
  if (typeof data === 'object' && data !== null) {
    const obj = data as { message?: string; error?: { message?: string } };
    return obj.message || obj.error?.message || fallback;
  }
  return typeof data === 'string' ? data : fallback;
};

const extractErrors = (data: unknown): ApiError['errors'] => {
  const errors: ApiErrorDetail[] = [];
  if (data && Array.isArray(data)) {
    for (const errorItem of data) {
      if (errorItem?.error?.message) {
        if (errors.some((e) => e.error.message === errorItem.error.message)) {
          continue;
        }
        errors.push({
          error: {
            message: errorItem.error.message,
            type: errorItem.error.type || 'unknown',
            code: errorItem.error.code,
          },
        });
      }
    }
  }
  return errors;
};

const getErrorIdFromErrorResponse = (data: unknown): string | undefined => {
  if (
    Array.isArray(data) &&
    data[0] != null &&
    typeof data[0] === 'object' &&
    'errorId' in data[0]
  ) {
    return (data[0] as { errorId?: string }).errorId;
  }
  if (typeof data === 'object' && data !== null && 'errorId' in data) {
    return (data as { errorId?: string }).errorId;
  }
  return undefined;
};

export const AxiosUtil = {
  get: <T>(url: string, config?: AppAxiosRequestConfig) =>
    createRequest<T>('get', url, undefined, config),

  post: <T, D = unknown>(url: string, data?: D, config?: AppAxiosRequestConfig) =>
    createRequest<T, D>('post', url, data, config),

  put: <T, D = unknown>(url: string, data?: D, config?: AppAxiosRequestConfig) =>
    createRequest<T, D>('put', url, data, config),

  patch: <T, D = unknown>(url: string, data?: D, config?: AppAxiosRequestConfig) =>
    createRequest<T, D>('patch', url, data, config),

  delete: <T>(url: string, config?: AppAxiosRequestConfig) =>
    createRequest<T>('delete', url, undefined, config),

  handleError,
};

/**
 * Creates standard CompanyCode header object
 * Note: This is mainly for backwards compatibility. The request interceptor
 * automatically adds CompanyCode header, so you typically don't need to call this.
 *
 * @param companyCode - The company code to include in headers
 * @returns Headers object with CompanyCode
 * @deprecated Use automatic header injection via interceptor instead
 */
export const createCompanyHeaders = (companyCode: string) => ({
  CompanyCode: companyCode,
});

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  );
}

export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred'): string {
  if (isApiError(error)) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return fallback;
}

/** Get errorId from API error (e.g. zip-check returns MASTER_002). Reads from originalError.response.data. */
export function getErrorIdFromApiError(error: unknown): string | undefined {
  const err = error as {
    originalError?: { response?: { data?: unknown } };
    errors?: { error?: { code?: string } }[];
  };
  const data = err?.originalError?.response?.data;
  const errorId = getErrorIdFromErrorResponse(data);
  if (errorId != null) {
    return errorId;
  }
  if (err?.errors?.[0]?.error?.code) {
    return err.errors[0].error.code;
  }
  return undefined;
}

export const handleApiCall = async <T>(
  apiCall: () => Promise<T>,
  errorMessage?: string,
): Promise<T> => {
  try {
    return await apiCall();
  } catch (error) {
    if (errorMessage) {
      console.error(errorMessage, error);
    }
    const apiError = isApiError(error) ? error : await AxiosUtil.handleError(error as AxiosError);
    if (errorMessage && apiError) {
      apiError.message = `${errorMessage}: ${apiError.message}`;
    }
    throw apiError;
  }
};

export const withErrorHandling = <TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn>,
  errorMessage?: string,
) => {
  return async (...args: TArgs): Promise<TReturn> => {
    return handleApiCall(() => fn(...args), errorMessage);
  };
};

export default AxiosUtil;
