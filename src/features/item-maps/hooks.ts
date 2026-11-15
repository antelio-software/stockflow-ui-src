import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../shared/constants/queryKeys';
import { itemMapApi } from './api';
import type {
  InternalCreateItemMapsRequestDto,
  InternalDeleteItemMapRequestDto,
  InternalGetItemMapRequestDto,
  InternalUpdateItemMapRequestDto,
  InternalUpdateItemMapsRequestDto,
} from './dtos/item-map-dto';

export const useItemMapsQuery = (params: InternalGetItemMapRequestDto) => {
  return useQuery({
    queryKey: queryKeys.itemMaps.list(params),
    queryFn: () => itemMapApi.getItemMaps(params),
  });
};

export const useItemMapMutations = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (dto: InternalCreateItemMapsRequestDto) => itemMapApi.createItemMaps(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (params: InternalDeleteItemMapRequestDto) => itemMapApi.deleteItemMap(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (items: InternalDeleteItemMapRequestDto[]) => {
      await Promise.all(items.map((params) => itemMapApi.deleteItemMap(params)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      itemNo,
      ...body
    }: Omit<InternalUpdateItemMapRequestDto, 'itemNo'> & { itemNo: string }) =>
      itemMapApi.updateItemMap(itemNo, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });

  const updateItemMapsMutation = useMutation({
    mutationFn: (body: InternalUpdateItemMapsRequestDto) => itemMapApi.updateItemMaps(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });

  return {
    createItemMaps: createMutation.mutate,
    isCreating: createMutation.isPending,
    deleteItemMap: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
    deleteItemMaps: bulkDeleteMutation.mutate,
    isBulkDeleting: bulkDeleteMutation.isPending,
    updateItemMap: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    updateItemMaps: updateItemMapsMutation.mutate,
    isUpdatingItemMaps: updateItemMapsMutation.isPending,
  };
};

export const useImportItemMapFromCsv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      custShopCode,
      csvFile,
      optionCsvFile,
    }: {
      custShopCode: string;
      csvFile: File;
      optionCsvFile?: File | null;
    }) => {
      return await itemMapApi.getItemMapsFromCsv(custShopCode, csvFile, optionCsvFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};

export type ImportRakutenItemMapFromCsvParams =
  | { variant: 'legacy'; custShopCode: string; csvFile: File; selectCsvFile: File }
  | { variant: 'sku'; custShopCode: string; csvFile: File };

export const useImportRakutenItemMapFromCsv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: ImportRakutenItemMapFromCsvParams) => {
      if (params.variant === 'legacy') {
        return await itemMapApi.getItemMapsFromRakutenCsv(
          params.custShopCode,
          params.csvFile,
          params.selectCsvFile,
        );
      }
      return await itemMapApi.getItemMapsFromRakutenSkuCsv(params.custShopCode, params.csvFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};

export const useImportItemMapFromShopserveCsv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ custShopCode, csvFile }: { custShopCode: string; csvFile: File }) => {
      return await itemMapApi.getItemMapsFromShopserveCsv(custShopCode, csvFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};

export const useImportItemMapFromYahooCsv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ custShopCode, csvFile }: { custShopCode: string; csvFile: File }) => {
      return await itemMapApi.getItemMapsFromYahooCsv(custShopCode, csvFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};

export const useImportItemMapFromMakeshopCsv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      custShopCode,
      csvFile,
      optionCsvFile,
    }: {
      custShopCode: string;
      csvFile: File;
      optionCsvFile?: File | null;
    }) => {
      return await itemMapApi.getItemMapsFromMakeshopCsv(custShopCode, csvFile, optionCsvFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};

export const useImportItemMapFromQoo10Csv = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      custShopCode,
      csvFile,
      optionCsvFile,
    }: {
      custShopCode: string;
      csvFile: File;
      optionCsvFile: File;
    }) => {
      return await itemMapApi.getItemMapsFromQoo10Csv(custShopCode, csvFile, optionCsvFile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};

export const useImportItemMapFromECSiteApi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (custShopCode: string) => {
      return await itemMapApi.getItemMapsFromECSiteApi(custShopCode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.itemMaps.all() });
    },
  });
};
