import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { paymentMethodsApi } from './api';
import type {
  InternalCreatePaymentMethodsRequestDto,
  InternalCreatePaymentMethodsResponseDto,
  InternalDeletePaymentMethodsRequestDto,
  InternalDeletePaymentMethodsResponseDto,
  InternalGetPaymentMethodsRequestDto,
} from './dtos/dto';

export const usePaymentMethodsQuery = (params: InternalGetPaymentMethodsRequestDto) => {
  return useQuery({
    queryKey: queryKeys.settings.paymentMethods.list(params),
    queryFn: () => paymentMethodsApi.getPaymentMethods(params),
  });
};

export const useCommonPaymentMethodsQuery = () =>
  useQuery({
    queryKey: queryKeys.settings.paymentMethods.commonPaymentMethods(),
    queryFn: () => paymentMethodsApi.getCommonPaymentMethods(),
  });

export const useDeletePaymentMethodsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalDeletePaymentMethodsResponseDto,
    ApiError,
    InternalDeletePaymentMethodsRequestDto
  >({
    mutationFn: (params) => paymentMethodsApi.deletePaymentMethods(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.paymentMethods.all() });
    },
  });
};

export const useCreatePaymentMethodsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalCreatePaymentMethodsResponseDto,
    ApiError,
    InternalCreatePaymentMethodsRequestDto
  >({
    mutationFn: (params) => paymentMethodsApi.createPaymentMethods(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.paymentMethods.all() });
    },
  });
};
