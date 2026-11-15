import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type { GetApiLogsRequestDto, GetApiLogsResponseDto } from './dtos/api-logs-dto';

export const apiLogsApi = {
  getLogs: withErrorHandling(
    async (params: GetApiLogsRequestDto): Promise<GetApiLogsResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.apiLogs.list()}${queryString}`;
      const response = await AxiosUtil.get<GetApiLogsResponseDto>(url);
      return response.data;
    },
    'Failed to fetch API logs',
  ),
};
