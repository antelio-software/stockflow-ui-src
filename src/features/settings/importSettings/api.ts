import { t } from 'i18next';
import { ApiDef } from '../../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../../utils/axiosUtil';
import { SearchUtil } from '../../../utils/searchUtil';
import type {
  InternalCreateImportSettingRequestDto,
  InternalDeleteImportSettingsRequestDto,
  InternalGetImportSettingsRequestDto,
  InternalGetImportSettingsResponseDto,
  InternalImportSettingDetailDto,
  InternalParseFileHeaderRequestDto,
  InternalParseFileHeaderResponseDto,
  InternalUpdateImportSettingRequestDto,
} from './dto';

export const importSettingsApi = {
  getImportSettings: withErrorHandling(
    async (
      params: InternalGetImportSettingsRequestDto,
    ): Promise<InternalGetImportSettingsResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.settings.importSettings.list()}${queryString}`;

      const res = await AxiosUtil.get<InternalGetImportSettingsResponseDto>(url);
      return res.data;
    },
    'Failed to fetch import settings',
  ),
  getImportSettingDetail: withErrorHandling(
    async (importFormatID: string): Promise<InternalImportSettingDetailDto> => {
      const url = ApiDef.internal.settings.importSettings.detail(importFormatID);
      const res = await AxiosUtil.get<InternalImportSettingDetailDto>(url);
      return res.data;
    },
    'Failed to fetch import setting detail',
  ),
  deleteImportSettings: withErrorHandling(
    async (params: InternalDeleteImportSettingsRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.importSettings.delete();
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to delete import settings',
  ),
  createImportSetting: withErrorHandling(
    async (params: InternalCreateImportSettingRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.importSettings.create();
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to create import setting',
  ),
  updateImportSetting: withErrorHandling(
    async (
      importFormatID: string,
      params: InternalUpdateImportSettingRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.importSettings.update(importFormatID);
      await AxiosUtil.put<void>(url, params);
    },
    'Failed to update import setting',
  ),
  parseFileHeader: withErrorHandling(
    async (
      params: InternalParseFileHeaderRequestDto,
    ): Promise<InternalParseFileHeaderResponseDto> => {
      const formData = new FormData();
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('importFile', params.importFile);
      formData.append('csvSeparateType', params.csvSeparateType);

      const res = await AxiosUtil.post<InternalParseFileHeaderResponseDto>(
        ApiDef.internal.settings.importSettings.parseFileHeader(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          validateStatus: (status) => (status ?? 0) < 500,
        },
      );
      return res.data;
    },
    t('setting.import:parseFileHeader.error'),
  ),
};
