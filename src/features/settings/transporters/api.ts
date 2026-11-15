import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type { InternalGetTransporterResponseDto } from './dto';

export const transporterApi = {
  getTransportersAll: withErrorHandling(async (): Promise<InternalGetTransporterResponseDto[]> => {
    const response = await AxiosUtil.get<InternalGetTransporterResponseDto[]>(
      ApiDef.internal.settings.transporters.listAll(),
    );
    return response.data;
  }, 'Failed to fetch transporters'),
  getTransportersBtoB: withErrorHandling(async (): Promise<InternalGetTransporterResponseDto[]> => {
    const response = await AxiosUtil.get<InternalGetTransporterResponseDto[]>(
      ApiDef.internal.settings.transporters.listBToB(),
    );
    return response.data;
  }, 'Failed to fetch transporters'),
  getTransportersBtoC: withErrorHandling(async (): Promise<InternalGetTransporterResponseDto[]> => {
    const response = await AxiosUtil.get<InternalGetTransporterResponseDto[]>(
      ApiDef.internal.settings.transporters.listBToC(),
    );
    return response.data;
  }, 'Failed to fetch transporters'),
};
