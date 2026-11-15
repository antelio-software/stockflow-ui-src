import { ApiDef } from '../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../utils/axiosUtil';
import type {
  InternalGetHubSpotNewsResponseDto,
  TransactionSummaryResponseDto,
} from './dtos/dashboard-dto';

export const dashboardApi = {
  getTransactionSummary: withErrorHandling(async (): Promise<TransactionSummaryResponseDto> => {
    const url = ApiDef.internal.dashboard.transactionSummary();

    const response = await AxiosUtil.get<TransactionSummaryResponseDto>(url);

    return response.data;
  }, 'Failed to fetch transaction summary'),

  getImportantNews: withErrorHandling(async (): Promise<InternalGetHubSpotNewsResponseDto[]> => {
    const url = ApiDef.internal.dashboard.importantNews();

    const response = await AxiosUtil.get<InternalGetHubSpotNewsResponseDto[]>(url);

    return response.data;
  }, 'Failed to fetch important news'),

  getUpdateInfo: withErrorHandling(async (): Promise<InternalGetHubSpotNewsResponseDto[]> => {
    const url = ApiDef.internal.dashboard.updateInfo();

    const response = await AxiosUtil.get<InternalGetHubSpotNewsResponseDto[]>(url);

    return response.data;
  }, 'Failed to fetch update info'),
};
