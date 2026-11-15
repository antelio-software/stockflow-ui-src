import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { importSettingsApi } from './api';
import type {
  InternalCreateImportSettingRequestDto,
  InternalDeleteImportSettingsRequestDto,
  InternalGetImportSettingsRequestDto,
  InternalParseFileHeaderRequestDto,
  InternalUpdateImportSettingRequestDto,
} from './dto';

export const useImportSettingsQuery = (params: InternalGetImportSettingsRequestDto) => {
  return useQuery({
    queryKey: queryKeys.settings.importSettings.list(params),
    queryFn: () => importSettingsApi.getImportSettings(params),
  });
};

export const useImportSettingDetailQuery = (importFormatID: string | null) => {
  return useQuery({
    queryKey: queryKeys.settings.importSettings.detail(importFormatID ?? ''),
    queryFn: () => {
      if (!importFormatID) {
        throw new Error('Import Format ID is required');
      }
      return importSettingsApi.getImportSettingDetail(importFormatID);
    },
    enabled: importFormatID !== null,
    refetchOnMount: true,
  });
};

export const useDeleteImportSettings = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, InternalDeleteImportSettingsRequestDto>({
    mutationFn: (params) => importSettingsApi.deleteImportSettings(params),
    onSuccess: () => {
      // Invalidate import settings list queries to refetch after deletion
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.importSettings.all() });
    },
  });
};

export const useCreateImportSetting = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, InternalCreateImportSettingRequestDto>({
    mutationFn: (params) => importSettingsApi.createImportSetting(params),
    onSuccess: () => {
      // Invalidate import settings list queries to refetch after creation
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.importSettings.all() });
    },
  });
};

export const useUpdateImportSetting = () => {
  const queryClient = useQueryClient();

  return useMutation<
    void,
    ApiError,
    { importFormatID: string; params: InternalUpdateImportSettingRequestDto }
  >({
    mutationFn: ({ importFormatID, params }) =>
      importSettingsApi.updateImportSetting(importFormatID, params),
    onSuccess: () => {
      // Invalidate import settings list and detail queries to refetch after update
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.importSettings.all() });
    },
  });
};

export const useParseFileHeader = () => {
  return useMutation({
    mutationFn: (params: InternalParseFileHeaderRequestDto) =>
      importSettingsApi.parseFileHeader(params),
  });
};
