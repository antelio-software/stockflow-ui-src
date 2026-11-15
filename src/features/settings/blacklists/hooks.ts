import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import type { ApiResponse } from '../../../utils/axiosUtil';
import { blacklistsApi } from './api';
import type {
  InternalCreateBlacklistRequestDto,
  InternalDeleteBlacklistRequestDto,
  InternalDeleteBlacklistResponseDto,
  InternalExportBlacklistRequestDto,
  InternalGetBlacklistRequestDto,
  InternalImportBlacklistResponseDto,
} from './dtos/dtos';

export const useBlacklistsQuery = (params: InternalGetBlacklistRequestDto) => {
  const requestParams: InternalGetBlacklistRequestDto = {
    limit: params.limit ?? DEFAULT_LIMIT,
    offset: params.offset ?? DEFAULT_OFFSET,
    dataName: params.dataName,
    data: params.data,
  };

  return useQuery({
    queryKey: queryKeys.settings.blacklists.list(requestParams),
    queryFn: () => blacklistsApi.getBlacklists(requestParams),
  });
};

export const useDeleteBlacklistsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    InternalDeleteBlacklistResponseDto,
    unknown,
    InternalDeleteBlacklistRequestDto
  >({
    mutationFn: (payload) => blacklistsApi.deleteBlacklists(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.blacklists.all() });
    },
  });
};

export const useCreateBlacklistMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, InternalCreateBlacklistRequestDto>({
    mutationFn: (payload) => blacklistsApi.createBlacklist(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.blacklists.all() });
    },
  });
};

export const useExportBlacklistsMutation = () =>
  useMutation<Blob, unknown, InternalExportBlacklistRequestDto>({
    mutationFn: (params) => blacklistsApi.exportBlacklists(params),
  });

export const useImportBlacklistsCsvMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<InternalImportBlacklistResponseDto | null>,
    unknown,
    {
      characterEncoding: string;
      csvFile: File;
    }
  >({
    mutationFn: (params) => blacklistsApi.importBlacklistsCsv(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.blacklists.all() });
    },
  });
};
