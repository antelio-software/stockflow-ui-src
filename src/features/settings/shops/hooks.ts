import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { queryKeys } from '../../../shared/constants/queryKeys';
import { FETCH_ALL_LIMIT } from '../../../shared/constants/ui';
import type { ApiError } from '../../../utils/axiosUtil';
import { useAuthStore } from '../../auth/store';
import { shopApi } from './api';
import type {
  InternalAuthenticateEcCubeRequestDto,
  InternalAuthenticateEcforceRequestDto,
  InternalCreateShopRequestDto,
  InternalDeleteShopRequestDto,
  InternalGetApiCredentialsEcCubeResponseDto,
  InternalGetApiCredentialsEcforceResponseDto,
  InternalGetApiCredentialsNextEngineResponseDto,
  InternalGetApiCredentialsShopifyV2ResponseDto,
  InternalGetShopRequestDto,
  InternalGetShopifyV2LaunchContextResponseDto,
  InternalManualStockSyncRequestDto,
  InternalQoo10AuthRequestDto,
  InternalRegisterApiCredentialsBaseRequestDto,
  InternalRegisterApiCredentialsCrossMallRequestDto,
  InternalRegisterApiCredentialsEcCubeRequestDto,
  InternalRegisterApiCredentialsEcforceRequestDto,
  InternalRegisterApiCredentialsMakeshopRequestDto,
  InternalRegisterApiCredentialsMakeshopV2RequestDto,
  InternalRegisterApiCredentialsNextEngineRequestDto,
  InternalRegisterApiCredentialsRakutenRequestDto,
  InternalRegisterApiCredentialsShopifyRequestDto,
  InternalRegisterApiCredentialsShopserveRequestDto,
  InternalRegisterApiCredentialsTemuRequestDto,
  InternalRegisterApiCredentialsYahooAuthRequestDto,
  InternalRegisterApiCredentialsYahooRequestDto,
  InternalRegisterColorMeAuthRequestDto,
  InternalRegisterNextEngineWarehouseCredentialsRequestDto,
  InternalUpdateApiIntegrationSettingsRequestDto,
  InternalUpdateShopRequestDto,
} from './dto';

export const useShopsQuery = (params: InternalGetShopRequestDto) => {
  const companyScopeKey = useAuthStore((state) => state.companyCode);

  return useQuery({
    queryKey: [...queryKeys.settings.shops.list(params), companyScopeKey ?? ''] as const,
    queryFn: () => shopApi.getShops(params),
  });
};

export const useAllShops = (enabled = true, companyScopeKey?: string | null) => {
  const currentCompanyCode = useAuthStore((state) => state.companyCode);
  const resolvedCompanyScopeKey = companyScopeKey ?? currentCompanyCode;
  const queryKey =
    resolvedCompanyScopeKey == null
      ? queryKeys.settings.shops.list({ offset: 0, limit: FETCH_ALL_LIMIT })
      : ([
          'settings',
          'shops',
          { offset: 0, limit: FETCH_ALL_LIMIT },
          resolvedCompanyScopeKey,
        ] as const);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey,
    queryFn: () => shopApi.getShops({ offset: 0, limit: FETCH_ALL_LIMIT }),
    enabled,
  });

  return {
    shops: data?.shops ?? [],
    totalCount: data?.totalCount ?? 0,
    isLoading,
    isError,
    isFetching,
    refetch,
  };
};

export const useCreateShop = () => {
  const queryClient = useQueryClient();

  return useMutation<{ custShopCode: string }, ApiError, InternalCreateShopRequestDto>({
    mutationFn: (params) => shopApi.createShop(params),
    onSuccess: () => {
      // Invalidate shops list queries to refetch after creation
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useDeleteShops = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Array<{ custShopCode: string; deleted: boolean }> | null,
    ApiError,
    InternalDeleteShopRequestDto
  >({
    mutationFn: (params) => shopApi.deleteShops(params),
    onSuccess: () => {
      // Invalidate shops list queries to refetch after deletion
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useShopDetailQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.detail(custShopCode),
    queryFn: () => shopApi.getShopDetail(custShopCode),
    enabled: !!custShopCode,
  });
};

export const useUpdateShop = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalUpdateShopRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.updateShop(custShopCode, params),
    onSuccess: (_, variables) => {
      // Invalidate shop detail and list queries to refetch after update
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useShopifyCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.shopifyCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getShopifyCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterShopifyCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsShopifyRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerShopifyCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.shopifyCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useShopifyV2CredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.shopifyV2Credentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getShopifyV2Credentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useShopifyV2LaunchContextQuery = (shopDomain: string, enabled = true) => {
  return useQuery<InternalGetShopifyV2LaunchContextResponseDto, ApiError>({
    queryKey: queryKeys.settings.shops.apiIntegration.shopifyV2LaunchContext(shopDomain),
    queryFn: () => shopApi.getShopifyV2LaunchContext(shopDomain),
    enabled: enabled && !!shopDomain,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRefreshShopifyV2Billing = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalGetApiCredentialsShopifyV2ResponseDto,
    ApiError,
    { custShopCode: string }
  >({
    mutationFn: ({ custShopCode }) => shopApi.refreshShopifyV2Billing(custShopCode),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.shopifyV2Credentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useBaseCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.baseCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getBaseCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterBaseCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsBaseRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.registerBaseCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.baseCredentials(variables.custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useRegisterColorMeCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterColorMeAuthRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerColorMeCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useNextEngineCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.nextEngineCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getNextEngineCredentials(custShopCode);
      } catch (error) {
        const apiError = error as ApiError & {
          originalError?: AxiosError<{ errorId?: string; message?: string }>;
        };
        if (apiError?.status === 404) {
          let errorId: string | undefined;

          if (apiError.originalError?.response?.data) {
            const responseData = apiError.originalError.response.data as
              | { errorId?: string; message?: string }
              | string;
            if (typeof responseData === 'object' && responseData !== null) {
              errorId = responseData.errorId;
            }
          }

          if (!errorId) {
            const axiosError = error as AxiosError<{ errorId?: string; message?: string }>;
            if (axiosError?.response?.data) {
              const responseData = axiosError.response.data;
              if (typeof responseData === 'object' && responseData !== null) {
                errorId = responseData.errorId;
              }
            }
          }

          if (!errorId && typeof error === 'object' && error !== null) {
            const errorObj = error as { response?: { data?: { errorId?: string } } };
            if (errorObj.response?.data?.errorId) {
              errorId = errorObj.response.data.errorId;
            }
          }

          if (!errorId && apiError.message) {
            const errorIdMatch = apiError.message.match(/EC_API_NEXT_ENGINE_001/);
            if (errorIdMatch) {
              errorId = 'EC_API_NEXT_ENGINE_001';
            }
          }

          if (errorId === 'EC_API_NEXT_ENGINE_001') {
            return {
              loginCompleted: true,
              warehouseNotRegistered: true,
            } as unknown as InternalGetApiCredentialsNextEngineResponseDto;
          }
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });
};

export const useRegisterNextEngineCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsNextEngineRequestDto }
  >({
    mutationFn: async ({ custShopCode, params }) => {
      const result = await shopApi.registerNextEngineCredentials(custShopCode, params);
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.refetchQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.nextEngineCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
    onError: (error) => {
      console.error('Mutation onError called in hook:', error);
    },
    onSettled: () => {
      // Mutation completed (success or error)
    },
  });
};

export const useNextEngineWarehousesQuery = (custShopCode: string, enabled?: boolean) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.nextEngineWarehouses(custShopCode),
    queryFn: () => shopApi.getNextEngineWarehouses(custShopCode),
    enabled: enabled !== false && !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterNextEngineWarehouseCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterNextEngineWarehouseCredentialsRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerNextEngineWarehouseCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.nextEngineCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.nextEngineWarehouses(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useUpdateIntegrationSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalUpdateApiIntegrationSettingsRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.updateIntegrationSettings(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
    },
  });
};

export const useDeleteIntegrationSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (custShopCode) => shopApi.deleteIntegrationSettings(custShopCode),
    onSettled: (_, __, custShopCode) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.shopifyCredentials(custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.temuCredentials(custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.crossMallCredentials(custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.qoo10Credentials(custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useManualStockSync = () => {
  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalManualStockSyncRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.manualStockSync(custShopCode, params),
  });
};

export const useTemuCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.temuCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getTemuCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterTemuCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsTemuRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.registerTemuCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.temuCredentials(variables.custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useCrossMallCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.crossMallCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getCrossMallCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterCrossMallCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsCrossMallRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerCrossMallCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.crossMallCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useEcCubeCredentialsQuery = (custShopCode: string, enabled?: boolean) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.ecCubeCredentials(custShopCode),
    queryFn: async (): Promise<InternalGetApiCredentialsEcCubeResponseDto | null> => {
      try {
        return await shopApi.getEcCubeCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: enabled !== false && !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useAuthenticateEcCube = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalAuthenticateEcCubeRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.authenticateEcCube(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.ecCubeCredentials(variables.custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useRegisterEcCubeCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsEcCubeRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerEcCubeCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.ecCubeCredentials(variables.custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useShopserveCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.shopserveCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getShopserveCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterShopserveCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsShopserveRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerShopserveCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.shopserveCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useMakeshopCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.makeshopCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getMakeshopCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterMakeshopCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsMakeshopRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerMakeshopCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.makeshopCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useMakeshopV2CredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.makeshopV2Credentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getMakeshopV2Credentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterMakeshopV2Credentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsMakeshopV2RequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerMakeshopV2Credentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.makeshopV2Credentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useEcforceCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.ecforceCredentials(custShopCode),
    queryFn: async (): Promise<InternalGetApiCredentialsEcforceResponseDto | null> => {
      try {
        return await shopApi.getEcforceCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterEcforceCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsEcforceRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerEcforceCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.ecforceCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useAuthenticateEcforce = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalAuthenticateEcforceRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.authenticateEcforce(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.ecforceCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useYahooCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.yahooCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getYahooCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterYahooAuth = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsYahooAuthRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) => shopApi.registerYahooAuth(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.yahooCredentials(variables.custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useRegisterYahooCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsYahooRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerYahooCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.yahooCredentials(variables.custShopCode),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useRakutenCredentialsQuery = (custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.rakutenCredentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getRakutenCredentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useRegisterRakutenCredentials = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { custShopCode: string; params: InternalRegisterApiCredentialsRakutenRequestDto }
  >({
    mutationFn: ({ custShopCode, params }) =>
      shopApi.registerRakutenCredentials(custShopCode, params),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.apiIntegration.rakutenCredentials(
          variables.custShopCode,
        ),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
    },
  });
};

export const useQoo10CredentialsQuery = (custShopCode: string, enabled?: boolean) => {
  return useQuery({
    queryKey: queryKeys.settings.shops.apiIntegration.qoo10Credentials(custShopCode),
    queryFn: async () => {
      try {
        return await shopApi.getQoo10Credentials(custShopCode);
      } catch (error) {
        if ((error as ApiError)?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: enabled !== false && !!custShopCode,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

export const useQoo10Auth = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, { custShopCode: string; params: InternalQoo10AuthRequestDto }>(
    {
      mutationFn: ({ custShopCode, params }) => shopApi.qoo10Auth(custShopCode, params),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: queryKeys.settings.shops.apiIntegration.qoo10Credentials(
            variables.custShopCode,
          ),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.settings.shops.detail(variables.custShopCode),
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.settings.shops.all() });
      },
    },
  );
};
