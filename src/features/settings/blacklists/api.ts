import { ApiDef } from '../../../shared/constants/apiDef';
import { type ApiResponse, AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type {
  InternalBlacklistResponseDto,
  InternalCreateBlacklistRequestDto,
  InternalDeleteBlacklistRequestDto,
  InternalDeleteBlacklistResponseDto,
  InternalExportBlacklistRequestDto,
  InternalGetBlacklistRequestDto,
  InternalImportBlacklistResponseDto,
} from './dtos/dtos';

export const blacklistsApi = {
  getBlacklists: withErrorHandling(
    async (params: InternalGetBlacklistRequestDto): Promise<InternalBlacklistResponseDto> => {
      const url = ApiDef.internal.settings.blacklists.list();
      const response = await AxiosUtil.get<InternalBlacklistResponseDto>(url, { params });
      return response.data;
    },
    'Failed to fetch blacklists',
  ),
  createBlacklist: withErrorHandling(
    async (payload: InternalCreateBlacklistRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.blacklists.create();
      await AxiosUtil.post<void>(url, payload);
    },
    'Failed to create blacklist',
  ),
  deleteBlacklists: withErrorHandling(
    async (
      payload: InternalDeleteBlacklistRequestDto,
    ): Promise<InternalDeleteBlacklistResponseDto> => {
      const url = ApiDef.internal.settings.blacklists.delete();
      const response = await AxiosUtil.post<InternalDeleteBlacklistResponseDto, typeof payload>(
        url,
        payload,
      );
      return response.data;
    },
    'Failed to delete blacklists',
  ),
  exportBlacklists: withErrorHandling(
    async (params: InternalExportBlacklistRequestDto): Promise<Blob> => {
      const url = ApiDef.internal.settings.blacklists.export();
      const response = await AxiosUtil.get<Blob>(url, { params, responseType: 'blob' });
      return response.data;
    },
    'Failed to export blacklists',
  ),
  importBlacklistsCsv: withErrorHandling(
    async (params: {
      characterEncoding: string;
      csvFile: File;
    }): Promise<ApiResponse<InternalImportBlacklistResponseDto | null>> => {
      const formData = new FormData();
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('csvFile', params.csvFile);

      return AxiosUtil.post<InternalImportBlacklistResponseDto | null>(
        ApiDef.internal.settings.blacklists.csvImport(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          validateStatus: (status) => status === 201 || status === 400,
        },
      );
    },
    'Failed to import blacklists CSV',
  ),
};
