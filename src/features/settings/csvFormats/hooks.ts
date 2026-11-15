import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import { csvFormatApi } from './api';

export const useCsvFormatsQuery = () => {
  return useQuery({
    queryKey: queryKeys.settings.csvFormats.list(),
    queryFn: () => csvFormatApi.getCsvFormats(),
  });
};
