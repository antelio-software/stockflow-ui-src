import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  InternalCsvExportInventoriesRequestDto,
  InternalGetInventoriesRequestDto,
  InternalGetInventoriesResponseDto,
} from './dtos/inventory-dto';
import type {
  InternalCsvExportInventoriesHistoryRequestDto,
  InternalGetInventoriesHistoryRequestDto,
  InternalGetInventoriesHistoryResponseDto,
} from './dtos/inventory-history-dto';

export const inventoryApi = {
  getInventories: withErrorHandling(
    async (
      params: InternalGetInventoriesRequestDto,
    ): Promise<InternalGetInventoriesResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.inventory.list()}${queryString}`;
      const response = await AxiosUtil.get<InternalGetInventoriesResponseDto>(url);
      return response.data;
    },
    'Failed to fetch inventories',
  ),

  exportInventories: withErrorHandling(
    async (params: InternalCsvExportInventoriesRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.inventory.csvExport()}${queryString}`;
      const response = await AxiosUtil.get<Blob>(url, { responseType: 'blob' });
      return response.data;
    },
    'Failed to export inventories',
  ),

  getInventoriesHistory: withErrorHandling(
    async (
      params: InternalGetInventoriesHistoryRequestDto,
    ): Promise<InternalGetInventoriesHistoryResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.inventory.history()}${queryString}`;
      const response = await AxiosUtil.get<InternalGetInventoriesHistoryResponseDto>(url);
      return response.data;
    },
    'Failed to fetch inventories history',
  ),

  exportInventoriesHistory: withErrorHandling(
    async (params: InternalCsvExportInventoriesHistoryRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.inventory.historyCsvExport()}${queryString}`;
      const response = await AxiosUtil.get<Blob>(url, { responseType: 'blob' });
      return response.data;
    },
    'Failed to export inventories history',
  ),
};
