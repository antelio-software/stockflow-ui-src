import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { orderTriggerApi } from './api';
import type {
  InternalCreateOrderTriggerRequestDto,
  InternalDeleteOrderTriggersRequestDto,
  InternalGetOrderTriggersRequestDto,
  InternalUpdateOrderTriggerEnabledRequestDto,
  InternalUpdateOrderTriggerRequestDto,
} from './dto';

export const getOrderTriggersListQueryOptions = (params: InternalGetOrderTriggersRequestDto) => ({
  queryKey: queryKeys.settings.orderTriggers.list(params),
  queryFn: () => orderTriggerApi.getOrderTriggers(params),
});

export const useOrderTriggersQuery = (params: InternalGetOrderTriggersRequestDto) => {
  return useQuery(getOrderTriggersListQueryOptions(params));
};

export const useUpdateOrderTriggerEnabled = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { triggerId: number; params: InternalUpdateOrderTriggerEnabledRequestDto }
  >({
    mutationFn: ({ triggerId, params }) =>
      orderTriggerApi.updateOrderTriggerEnabled(triggerId, params),
    onSuccess: () => {
      // Invalidate order triggers list queries to refetch after update
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.orderTriggers.all() });
    },
  });
};

export const useDeleteOrderTriggers = () => {
  const queryClient = useQueryClient();

  return useMutation<
    Array<{ ecOrderTriggerId: number; deleted: boolean }>,
    ApiError,
    InternalDeleteOrderTriggersRequestDto
  >({
    mutationFn: (params) => orderTriggerApi.deleteOrderTriggers(params),
    onSuccess: () => {
      // Invalidate order triggers list queries to refetch after deletion
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.orderTriggers.all() });
    },
  });
};

export const useOrderTriggerDetailQuery = (triggerId: number | null) => {
  return useQuery({
    queryKey: ['settings', 'orderTriggers', 'detail', triggerId],
    queryFn: () => {
      if (!triggerId) {
        throw new Error('Trigger ID is required');
      }
      return orderTriggerApi.getOrderTriggerDetail(triggerId);
    },
    enabled: triggerId !== null,
    refetchOnMount: true,
  });
};

export const useCreateOrderTrigger = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, InternalCreateOrderTriggerRequestDto>({
    mutationFn: (params) => orderTriggerApi.createOrderTrigger(params),
    onSuccess: () => {
      // Invalidate order triggers list queries to refetch after creation
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.orderTriggers.all() });
    },
  });
};

export const useUpdateOrderTrigger = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { triggerId: number; params: InternalUpdateOrderTriggerRequestDto }
  >({
    mutationFn: ({ triggerId, params }) => orderTriggerApi.updateOrderTrigger(triggerId, params),
    onSuccess: () => {
      // Invalidate order triggers list and detail queries to refetch after update
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.orderTriggers.all() });
    },
  });
};

export const useConditionConcatTypesQuery = () => {
  return useQuery({
    queryKey: ['settings', 'orderTriggers', 'master', 'conditionConcatType'],
    queryFn: () => orderTriggerApi.getConditionConcatTypes(),
  });
};

export const useConditionsQuery = () => {
  return useQuery({
    queryKey: ['settings', 'orderTriggers', 'master', 'condition'],
    queryFn: () => orderTriggerApi.getConditions(),
  });
};

export const useSubjectsQuery = () => {
  return useQuery({
    queryKey: ['settings', 'orderTriggers', 'master', 'subject'],
    queryFn: () => orderTriggerApi.getSubjects(),
  });
};

export const useActionsQuery = () => {
  return useQuery({
    queryKey: ['settings', 'orderTriggers', 'master', 'action'],
    queryFn: () => orderTriggerApi.getActions(),
  });
};
