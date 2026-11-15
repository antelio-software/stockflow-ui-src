import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type {
  InternalCreateDeliveryMethodsRequestDto,
  InternalCreateDeliveryMethodsResponseDto,
  InternalDeleteDeliveryMethodsRequestDto,
  InternalDeleteDeliveryMethodsResponseDto,
  InternalGetCommonTransportersResponseDto,
  InternalGetDeliveryMethodsRequestDto,
  InternalGetDeliveryMethodsResponseDto,
} from './dtos/dto';

export const deliveryMethodsApi = {
  getDeliveryMethods: withErrorHandling(
    async (
      params: InternalGetDeliveryMethodsRequestDto,
    ): Promise<InternalGetDeliveryMethodsResponseDto> => {
      const url = ApiDef.internal.settings.deliveryMethods.list();
      const response = await AxiosUtil.get<InternalGetDeliveryMethodsResponseDto>(url, { params });
      return response.data;
    },
    'Failed to fetch delivery methods',
  ),
  getCommonTransporters: withErrorHandling(
    async (): Promise<InternalGetCommonTransportersResponseDto> => {
      const url = ApiDef.internal.settings.deliveryMethods.commonTransporters();
      const response = await AxiosUtil.get<InternalGetCommonTransportersResponseDto>(url);
      return response.data;
    },
    'Failed to fetch common transporters',
  ),
  deleteDeliveryMethods: withErrorHandling(
    async (
      payload: InternalDeleteDeliveryMethodsRequestDto,
    ): Promise<InternalDeleteDeliveryMethodsResponseDto> => {
      const url = ApiDef.internal.settings.deliveryMethods.delete();
      const response = await AxiosUtil.post<
        InternalDeleteDeliveryMethodsResponseDto,
        typeof payload
      >(url, payload);
      return response.data;
    },
    'Failed to delete delivery methods',
  ),
  createDeliveryMethods: withErrorHandling(
    async (
      payload: InternalCreateDeliveryMethodsRequestDto,
    ): Promise<InternalCreateDeliveryMethodsResponseDto> => {
      const url = ApiDef.internal.settings.deliveryMethods.create();
      const response = await AxiosUtil.post<
        InternalCreateDeliveryMethodsResponseDto,
        typeof payload
      >(url, payload);
      return response.data;
    },
    'Failed to create delivery methods',
  ),
};
