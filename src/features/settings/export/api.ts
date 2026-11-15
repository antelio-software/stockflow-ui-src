import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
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

export const exportSettingsApi = {
  getExportSettings: withErrorHandling(
    async (
      params: InternalGetExportSettingsRequestDto,
    ): Promise<InternalGetExportSettingsResponseDto> => {
      const { offset = 0, limit = 50 } = params;
      const searchParams = new URLSearchParams({
        offset: String(offset),
        limit: String(limit),
      });
      const url = `${ApiDef.internal.exportSettings.list()}?${searchParams.toString()}`;
      const response = await AxiosUtil.get<InternalGetExportSettingsResponseDto>(url);
      return response.data;
    },
    'Failed to fetch export settings',
  ),
  getExportSettingDetail: withErrorHandling(
    async (exportFormatID: string): Promise<InternalExportSettingDetailDto> => {
      const url = ApiDef.internal.exportSettings.detail(exportFormatID);
      const response = await AxiosUtil.get<InternalExportSettingDetailDto>(url);
      return response.data;
    },
    'Failed to fetch export setting detail',
  ),
  deleteExportSettings: withErrorHandling(
    async (
      params: InternalDeleteExportSettingsRequestDto,
    ): Promise<InternalDeleteExportSettingsResponseDto> => {
      const url = ApiDef.internal.exportSettings.delete();
      const response = await AxiosUtil.post<InternalDeleteExportSettingsResponseDto>(url, params);
      return response.data;
    },
    'Failed to delete export settings',
  ),
  createExportSettings: withErrorHandling(
    async (
      payload: InternalCreateExportSettingRequestDto,
    ): Promise<InternalCreateExportSettingResponseDto> => {
      const url = ApiDef.internal.exportSettings.create();
      const response = await AxiosUtil.post<InternalCreateExportSettingResponseDto>(url, payload);
      return response.data;
    },
    'Failed to create export settings',
  ),
  updateExportSettings: withErrorHandling(
    async (
      exportFormatID: string,
      payload: InternalUpdateExportSettingRequestDto,
    ): Promise<InternalUpdateExportSettingResponseDto> => {
      const url = ApiDef.internal.exportSettings.update(exportFormatID);
      const response = await AxiosUtil.put<InternalUpdateExportSettingResponseDto>(url, payload);
      return response.data;
    },
    'Failed to update export settings',
  ),
};
