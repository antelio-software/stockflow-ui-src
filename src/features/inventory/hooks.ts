import { useMutation, useQuery } from '@tanstack/react-query';
import { t } from 'i18next';
import { CACHE_TIMES } from '../../shared/constants/cache';
import { queryKeys } from '../../shared/constants/queryKeys';
import { downloadCsvBlob, generateCsvFileName } from '../../shared/utils/csvDownload';
import { inventoryApi } from './api';
import type { InternalCsvExportInventoriesRequestDto } from './dtos/inventory-dto';
import type { InternalCsvExportInventoriesHistoryRequestDto } from './dtos/inventory-history-dto';
import type {
  SearchInventoriesConditionFormType,
  SearchInventoriesHistoryConditionFormType,
} from './form';

export const useInventoriesQuery = (condition: SearchInventoriesConditionFormType) => {
  return useQuery({
    queryKey: queryKeys.inventory.list(condition),
    queryFn: () => inventoryApi.getInventories(condition),
    staleTime: CACHE_TIMES.SHORT,
  });
};

export const useInventoryCsvExport = () => {
  const mutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportInventoriesRequestDto;
      encodingHint?: string;
      formatName?: string;
    }) => inventoryApi.exportInventories(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(
          variables.formatName ?? t('inventory.list:table.toolbar.export.fileName'),
          t('inventory.list:title'),
        ),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportInventories: (
      params: InternalCsvExportInventoriesRequestDto,
      options?: {
        encodingHint?: string;
        formatName?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      mutation.mutate(
        { params, encodingHint: options?.encodingHint, formatName: options?.formatName },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExporting: mutation.isPending,
  };
};

export const useInventoriesHistoryQuery = (
  condition: SearchInventoriesHistoryConditionFormType,
) => {
  return useQuery({
    queryKey: queryKeys.inventorySpecificTime.list(condition),
    queryFn: () => inventoryApi.getInventoriesHistory(condition),
    enabled: Boolean(condition.dateTarget),
    staleTime: CACHE_TIMES.SHORT,
  });
};

export const useInventoriesHistoryCsvExport = () => {
  const mutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportInventoriesHistoryRequestDto;
      encodingHint?: string;
    }) => inventoryApi.exportInventoriesHistory(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(t('inventory.specific-time:table.toolbar.export.fileName')),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportInventoriesHistory: (
      params: InternalCsvExportInventoriesHistoryRequestDto,
      options?: {
        encodingHint?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      mutation.mutate(
        { params, encodingHint: options?.encodingHint },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExporting: mutation.isPending,
  };
};
