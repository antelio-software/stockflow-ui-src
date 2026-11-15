import { ApiDef } from '../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  InternalCsvExportReturnsRequestDto,
  InternalGetReturnedRequestDto,
  InternalGetReturnedResponseDto,
} from './dtos/returned-dto';

export const returnsApi = {
  getReturns: withErrorHandling(
    async (params: InternalGetReturnedRequestDto): Promise<InternalGetReturnedResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.returns.list()}${queryString}`;
      const response = await AxiosUtil.get<InternalGetReturnedResponseDto>(url);
      return response.data;
    },
    'Failed to fetch returns',
  ),
  csvExportReturns: withErrorHandling(
    async (params: InternalCsvExportReturnsRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.returns.csvExport()}${queryString}`;
      const response = await AxiosUtil.get<Blob>(url, {
        responseType: 'blob',
      });
      return response.data;
    },
    'Failed to export returns CSV',
  ),
};
