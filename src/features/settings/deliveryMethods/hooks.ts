import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { deliveryMethodsApi } from './api';
import type {
  InternalCreateDeliveryMethodsRequestDto,
  InternalCreateDeliveryMethodsResponseDto,
  InternalDeleteDeliveryMethodsRequestDto,
  InternalDeleteDeliveryMethodsResponseDto,
  InternalGetDeliveryMethodsRequestDto,
} from './dtos/dto';

export const useDeliveryMethodsQuery = (params: InternalGetDeliveryMethodsRequestDto) => {
  return useQuery({
    queryKey: queryKeys.settings.deliveryMethods.list(params),
    queryFn: () => deliveryMethodsApi.getDeliveryMethods(params),
  });
};

export const useCommonTransportersQuery = () => {
  return useQuery({
    queryKey: queryKeys.settings.deliveryMethods.commonTransporters(),
    queryFn: () => deliveryMethodsApi.getCommonTransporters(),
  });
};

export const useDeleteDeliveryMethodsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalDeleteDeliveryMethodsResponseDto,
    ApiError,
    InternalDeleteDeliveryMethodsRequestDto
  >({
    mutationFn: (params) => deliveryMethodsApi.deleteDeliveryMethods(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.deliveryMethods.all() });
    },
  });
};

export const useCreateDeliveryMethodsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalCreateDeliveryMethodsResponseDto,
    ApiError,
    InternalCreateDeliveryMethodsRequestDto
  >({
    mutationFn: (params) => deliveryMethodsApi.createDeliveryMethods(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.deliveryMethods.all() });
    },
  });
};
