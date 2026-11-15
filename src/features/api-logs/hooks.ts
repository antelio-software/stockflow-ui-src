import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../shared/constants/queryKeys';
import { apiLogsApi } from './api';

export const API_LOGS_PER_PAGE = 50;
const API_LOGS_FETCH_LIMIT = 1000;

export const useApiLogsQuery = () => {
  return useQuery({
    queryKey: queryKeys.apiLogs.list({ limit: API_LOGS_FETCH_LIMIT }),
    queryFn: () => apiLogsApi.getLogs({ limit: API_LOGS_FETCH_LIMIT }),
  });
};
