import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import { useAuthStore } from '../../auth/store';
import { supplierApi } from './api';

export const useSuppliers = () => {
  const companyCode = useAuthStore((state) => state.companyCode);
  const {
    data: suppliers = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: queryKeys.settings.suppliers(companyCode),
    queryFn: () => supplierApi.getSuppliers(),
    enabled: Boolean(companyCode),
  });

  return {
    suppliers,
    isSuppliersLoading: isLoading,
    isFetching,
    refetch,
  };
};
