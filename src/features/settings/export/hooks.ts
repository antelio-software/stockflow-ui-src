import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { exportSettingsApi } from './api';
import type {
  InternalCreateExportSettingRequestDto,
  InternalCreateExportSettingResponseDto,
  InternalDeleteExportSettingsRequestDto,
  InternalDeleteExportSettingsResponseDto,
  InternalExportSettingDetailDto,
  InternalGetExportSettingsRequestDto,
  InternalGetExportSettingsResponseDto,
  InternalUpdateExportSettingRequestDto,
  InternalUpdateExportSettingResponseDto,
} from './dtos/dto';

export const useExportSettingsQuery = (params: InternalGetExportSettingsRequestDto) => {
  return useQuery<InternalGetExportSettingsResponseDto, ApiError>({
    queryKey: queryKeys.settings.exportSettings.list(params),
    queryFn: () => exportSettingsApi.getExportSettings(params),
  });
};

export const useExportSettingDetailQuery = (exportFormatID?: string) => {
  return useQuery<InternalExportSettingDetailDto, ApiError>({
    queryKey: queryKeys.settings.exportSettings.detail(exportFormatID ?? ''),
    queryFn: () => exportSettingsApi.getExportSettingDetail(exportFormatID ?? ''),
    enabled: Boolean(exportFormatID),
  });
};

const defaultExportSettingsParams: InternalGetExportSettingsRequestDto = {
  offset: 0,
  limit: 200,
};

export const useExportSettings = (
  params: InternalGetExportSettingsRequestDto = defaultExportSettingsParams,
) => {
  return useExportSettingsQuery(params);
};

export const useDeleteExportSettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalDeleteExportSettingsResponseDto,
    ApiError,
    InternalDeleteExportSettingsRequestDto
  >({
    mutationFn: (params) => exportSettingsApi.deleteExportSettings(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.exportSettings.all() });
    },
  });
};

export const useCreateExportSettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalCreateExportSettingResponseDto,
    ApiError,
    InternalCreateExportSettingRequestDto
  >({
    mutationFn: (params) => exportSettingsApi.createExportSettings(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.exportSettings.all() });
    },
  });
};

export const useUpdateExportSettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalUpdateExportSettingResponseDto,
    ApiError,
    { exportFormatID: string; params: InternalUpdateExportSettingRequestDto }
  >({
    mutationFn: ({ exportFormatID, params }) =>
      exportSettingsApi.updateExportSettings(exportFormatID, params),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.exportSettings.all() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.exportSettings.detail(variables.exportFormatID),
      });
    },
  });
};
