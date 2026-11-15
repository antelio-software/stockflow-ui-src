import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type {
  DeliveryTimeMasterResponseItemDto,
  InternalCreateDeliveryTimeExchangesRequestDto,
  InternalCreateDeliveryTimeExchangesResponseDto,
  InternalDeleteDeliveryTimeExchangesRequestDto,
  InternalDeleteDeliveryTimeExchangesResponseDto,
  InternalGetCommonDeliveryTimesResponseDto,
  InternalGetDeliveryTimeExchangesRequestDto,
  InternalGetDeliveryTimeExchangesResponseDto,
  InternalGetDeliveryTimeResponseDto,
} from './dtos/dto';

export const deliveryTimeApi = {
  getDeliveryTimes: withErrorHandling(
    async (transporterCode: string): Promise<InternalGetDeliveryTimeResponseDto[]> => {
      const response = await AxiosUtil.get<DeliveryTimeMasterResponseItemDto[]>(
        ApiDef.internal.settings.deliveryTimes.list(transporterCode),
      );
      return response.data.map((item) => ({
        transporterCode,
        transporterName: null,
        deliveryTimeCode: item.code,
        deliveryTimeName: item.name ?? '',
      }));
    },
    'Failed to fetch delivery times',
  ),
  getDeliveryTimeExchanges: withErrorHandling(
    async (
      params: InternalGetDeliveryTimeExchangesRequestDto,
    ): Promise<InternalGetDeliveryTimeExchangesResponseDto> => {
      const url = ApiDef.internal.settings.deliveryTimeExchanges.list();
      const response = await AxiosUtil.get<InternalGetDeliveryTimeExchangesResponseDto>(url, {
        params,
      });
      return response.data;
    },
    'Failed to fetch delivery time exchanges',
  ),
  getCommonDeliveryTimes: withErrorHandling(
    async (): Promise<InternalGetCommonDeliveryTimesResponseDto> => {
      const url = ApiDef.internal.settings.deliveryTimeExchanges.commonDeliveryTimes();
      const response = await AxiosUtil.get<InternalGetCommonDeliveryTimesResponseDto>(url);
      return response.data;
    },
    'Failed to fetch common delivery times',
  ),
  deleteDeliveryTimeExchanges: withErrorHandling(
    async (
      payload: InternalDeleteDeliveryTimeExchangesRequestDto,
    ): Promise<InternalDeleteDeliveryTimeExchangesResponseDto> => {
      const url = ApiDef.internal.settings.deliveryTimeExchanges.delete();
      const response = await AxiosUtil.post<
        InternalDeleteDeliveryTimeExchangesResponseDto,
        typeof payload
      >(url, payload);
      return response.data;
    },
    'Failed to delete delivery time exchanges',
  ),
  createDeliveryTimeExchanges: withErrorHandling(
    async (
      payload: InternalCreateDeliveryTimeExchangesRequestDto,
    ): Promise<InternalCreateDeliveryTimeExchangesResponseDto> => {
      const url = ApiDef.internal.settings.deliveryTimeExchanges.create();
      const response = await AxiosUtil.post<
        InternalCreateDeliveryTimeExchangesResponseDto,
        typeof payload
      >(url, payload);
      return response.data;
    },
    'Failed to create delivery time exchanges',
  ),
};
