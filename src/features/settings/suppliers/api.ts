import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type { InternalGetSupplierCodeResponseDto } from './dto';

export const supplierApi = {
  getSuppliers: withErrorHandling(async (): Promise<InternalGetSupplierCodeResponseDto[]> => {
    const response = await AxiosUtil.get<InternalGetSupplierCodeResponseDto[]>(
      ApiDef.internal.settings.suppliers.list(),
    );
    return response.data;
  }, 'Failed to fetch suppliers'),
};
