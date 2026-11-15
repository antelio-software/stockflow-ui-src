import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError, ApiResponse } from '../../../utils/axiosUtil';
import { deliveriesApi } from './api';
import type {
  InternalCreateEcCustomerRequestDto,
  InternalCreateEcCustomerResponseDto,
  InternalEcCustomerIdAutoNumberingResponseDto,
  InternalGetEcCustomersRequestDto,
  InternalImportEcCustomersResponseDto,
  InternalUpdateEcCustomerRequestDto,
  InternalUpdateEcCustomerResponseDto,
} from './dtos/dto';

export const useEcCustomersQuery = (params: InternalGetEcCustomersRequestDto) =>
  useQuery({
    queryKey: queryKeys.settings.ecCustomers.list(params),
    queryFn: () => deliveriesApi.getEcCustomers(params),
  });

export const useEcCustomerIdAutoNumberingQuery = () =>
  useQuery<InternalEcCustomerIdAutoNumberingResponseDto>({
    queryKey: ['settings', 'ecCustomers', 'idAutoNumbering'],
    queryFn: () => deliveriesApi.getEcCustomerIdAutoNumbering(),
  });

export const useCreateEcCustomerMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalCreateEcCustomerResponseDto,
    ApiError,
    InternalCreateEcCustomerRequestDto
  >({
    mutationFn: (params) => deliveriesApi.createEcCustomer(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.ecCustomers.all() });
    },
  });
};

export const useEcCustomerDetailQuery = (ecCustomerCode: string) =>
  useQuery({
    queryKey: queryKeys.settings.ecCustomers.detail(ecCustomerCode),
    queryFn: () => deliveriesApi.getEcCustomerDetail(ecCustomerCode),
  });

export const useUpdateEcCustomerMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalUpdateEcCustomerResponseDto,
    ApiError,
    { ecCustomerCode: string; payload: InternalUpdateEcCustomerRequestDto }
  >({
    mutationFn: (params) => deliveriesApi.updateEcCustomer(params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.ecCustomers.all() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.ecCustomers.detail(variables.ecCustomerCode),
      });
    },
  });
};

export const useImportEcCustomersCsvMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<InternalImportEcCustomersResponseDto | null>,
    ApiError,
    {
      characterEncoding: string;
      csvFile: File;
    }
  >({
    mutationFn: (params) => deliveriesApi.importEcCustomersCsv(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.ecCustomers.all() });
    },
  });
};
