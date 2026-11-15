import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queryKeys } from '../../shared/constants/queryKeys';
import { downloadCsvBlob, generateCsvFileName } from '../../shared/utils/csvDownload';
import { itemApi } from './api';
import type { InternalCsvExportItemsRequestDto } from './dtos/item-dto';
import type { CreateItemFormType, SearchItemsConditionFormType, UpdateItemFormType } from './form';

export const useItemsQuery = (searchCondition: SearchItemsConditionFormType) => {
  return useQuery({
    queryKey: queryKeys.items.list(searchCondition),
    queryFn: () => itemApi.getItems(searchCondition),
  });
};

// Item mutation hooks
export const useItemQuery = (itemNo: string) => {
  return useQuery({
    queryKey: queryKeys.items.detail(itemNo),
    queryFn: () => itemApi.getItem(itemNo),
    enabled: !!itemNo,
  });
};

export const useItemMutations = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (form: CreateItemFormType) => itemApi.createItem(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.items.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.systemMasters.itemNo() });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      itemNo,
      updateDateTime,
      form,
    }: { itemNo: string; updateDateTime: string; form: UpdateItemFormType }) =>
      itemApi.updateItem(itemNo, updateDateTime, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.items.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.systemMasters.itemNo() });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (itemNos: string[]) => itemApi.bulkDeleteItems(itemNos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.items.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.systemMasters.itemNo() });
    },
  });

  return {
    createItem: createMutation.mutate,
    updateItem: updateMutation.mutate,
    bulkDeleteItems: bulkDeleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: bulkDeleteMutation.isPending,
  };
};

export const useItemCsvExport = () => {
  const exportMutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportItemsRequestDto;
      encodingHint?: string;
    }) => itemApi.csvExportItems(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(t('item.list:table.toolbar.export.fileName')),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportItems: (
      params: InternalCsvExportItemsRequestDto,
      options?: {
        encodingHint?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      exportMutation.mutate(
        { params, encodingHint: options?.encodingHint },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExporting: exportMutation.isPending,
  };
};

export const useItemCsvExportForUpsert = () => {
  const exportMutation = useMutation({
    mutationFn: () => itemApi.csvExportItemsForUpsert(),
    onSuccess: async (data) => {
      await downloadCsvBlob({
        blob: data,
        fileName: `items_upsert_${new Date().toISOString().split('T')[0]}.csv`,
      });
    },
  });

  return {
    exportItemsForUpsert: exportMutation.mutateAsync,
    isExportingForUpsert: exportMutation.isPending,
  };
};

export const useItemCsvImportCreate = () => {
  return useMutation({
    mutationFn: ({
      characterEncoding,
      csvFile,
    }: {
      characterEncoding: string;
      csvFile: File;
    }) => itemApi.csvImportCreate({ characterEncoding, csvFile }),
  });
};

export const useItemCsvImportUpsert = () => {
  return useMutation({
    mutationFn: ({
      characterEncoding,
      csvFile,
    }: {
      characterEncoding: string;
      csvFile: File;
    }) => itemApi.csvImportUpsert({ characterEncoding, csvFile }),
  });
};
