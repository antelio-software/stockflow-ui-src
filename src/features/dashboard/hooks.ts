import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../shared/constants/queryKeys';
import { dashboardApi } from './api';

export const useDashboardSummary = () => {
  return useQuery({
    queryKey: queryKeys.dashboard.summary(),
    queryFn: () => dashboardApi.getTransactionSummary(),
    refetchInterval: 5 * 60 * 1000,
  });
};

export const useImportantNews = () => {
  return useQuery({
    queryKey: queryKeys.dashboard.importantNews(),
    queryFn: () => dashboardApi.getImportantNews(),
    refetchInterval: 5 * 60 * 1000,
  });
};

export const useUpdateInfo = () => {
  return useQuery({
    queryKey: queryKeys.dashboard.updateInfo(),
    queryFn: () => dashboardApi.getUpdateInfo(),
    refetchInterval: 5 * 60 * 1000,
  });
};
