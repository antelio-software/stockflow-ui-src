import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CACHE_TIMES } from '../../../shared/constants/cache';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { deliveryTimeApi } from './api';
import type {
  InternalCreateDeliveryTimeExchangesRequestDto,
  InternalCreateDeliveryTimeExchangesResponseDto,
  InternalDeleteDeliveryTimeExchangesRequestDto,
  InternalDeleteDeliveryTimeExchangesResponseDto,
  InternalGetDeliveryTimeExchangesRequestDto,
} from './dtos/dto';

export const useDeliveryTimesQuery = (transporterCode?: string | null) => {
  const shouldFetch = Boolean(transporterCode);
  return useQuery({
    queryKey: queryKeys.settings.deliveryTimes(transporterCode ?? ''),
    queryFn: () => deliveryTimeApi.getDeliveryTimes(transporterCode as string),
    enabled: shouldFetch,
    staleTime: CACHE_TIMES.LONG,
    gcTime: CACHE_TIMES.VERY_LONG,
  });
};

export const useDeliveryTimeExchangesQuery = (params: InternalGetDeliveryTimeExchangesRequestDto) =>
  useQuery({
    queryKey: queryKeys.settings.deliveryTimeExchanges.list(params),
    queryFn: () => deliveryTimeApi.getDeliveryTimeExchanges(params),
  });

export const useCommonDeliveryTimesQuery = () =>
  useQuery({
    queryKey: queryKeys.settings.deliveryTimeExchanges.commonDeliveryTimes(),
    queryFn: () => deliveryTimeApi.getCommonDeliveryTimes(),
  });

export const useDeleteDeliveryTimeExchangesMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalDeleteDeliveryTimeExchangesResponseDto,
    ApiError,
    InternalDeleteDeliveryTimeExchangesRequestDto
  >({
    mutationFn: (params) => deliveryTimeApi.deleteDeliveryTimeExchanges(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.deliveryTimeExchanges.all() });
    },
  });
};

export const useCreateDeliveryTimeExchangesMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalCreateDeliveryTimeExchangesResponseDto,
    ApiError,
    InternalCreateDeliveryTimeExchangesRequestDto
  >({
    mutationFn: (params) => deliveryTimeApi.createDeliveryTimeExchanges(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.deliveryTimeExchanges.all() });
    },
  });
};
