import { ApiDef } from '../shared/constants/apiDef';
import { AxiosUtil, handleApiCall } from './axiosUtil';

export type SearchParamValue = string | number | boolean | null | undefined;
export type SearchParamsCompatible<T> = {
  [K in keyof T]: T[K] extends SearchParamValue ? T[K] : never;
};

export interface ZipCheckRequest {
  zipCode: string;
  isCod: boolean;
  isSagawa: boolean;
}

export interface ZipCheckResponse {
  address1: string;
  address2: string;
  address3: string;
  phonetic1: string;
  phonetic2: string;
  phonetic3: string;
  prefcode: string;
  zipcode: string;
}

export const SearchUtil = {
  buildSearchParams<T extends SearchParamsCompatible<T>>(conditions: T): Record<string, string> {
    const searchParams: Record<string, string> = {};

    for (const [key, value] of Object.entries(conditions)) {
      if (value !== undefined && value !== null && value !== '') {
        searchParams[key] = String(value);
      }
    }

    return searchParams;
  },
  buildApiQueryString<T extends SearchParamsCompatible<T>>(condition: T): string {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(condition)) {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    }

    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
  },
  searchAddressByZipCode: async (params: ZipCheckRequest): Promise<ZipCheckResponse> =>
    handleApiCall(async () => {
      const response = await AxiosUtil.post<ZipCheckResponse>(
        ApiDef.internal.systemMasters.zipCheck(),
        params,
      );
      return response.data;
    }, 'Failed to fetch address'),

  searchAddressByZipcloud: async (
    zipcode: string,
  ): Promise<{ address1: string; address2: string; address3: string } | null> => {
    const normalized = zipcode.replace(/-/g, '').trim();
    if (normalized.length !== 7) return null;

    const response = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${normalized}`);
    const data = (await response.json()) as {
      status: number;
      results?: { address1: string; address2: string; address3: string }[] | null;
    };

    if (data.status !== 200 || !data.results?.[0]) return null;
    const r = data.results[0];
    return { address1: r.address1, address2: r.address2, address3: r.address3 };
  },
};
