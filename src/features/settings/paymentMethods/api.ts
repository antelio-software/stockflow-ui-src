import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type {
  InternalCreatePaymentMethodsRequestDto,
  InternalCreatePaymentMethodsResponseDto,
  InternalDeletePaymentMethodsRequestDto,
  InternalDeletePaymentMethodsResponseDto,
  InternalGetCommonPaymentMethodsResponseDto,
  InternalGetPaymentMethodsRequestDto,
  InternalGetPaymentMethodsResponseDto,
} from './dtos/dto';

export const paymentMethodsApi = {
  getPaymentMethods: withErrorHandling(
    async (
      params: InternalGetPaymentMethodsRequestDto,
    ): Promise<InternalGetPaymentMethodsResponseDto> => {
      const url = ApiDef.internal.settings.paymentMethods.list();
      const response = await AxiosUtil.get<InternalGetPaymentMethodsResponseDto>(url, { params });
      return response.data;
    },
    'Failed to fetch payment methods',
  ),
  getCommonPaymentMethods: withErrorHandling(
    async (): Promise<InternalGetCommonPaymentMethodsResponseDto> => {
      const url = ApiDef.internal.settings.paymentMethods.commonPaymentMethods();
      const response = await AxiosUtil.get<InternalGetCommonPaymentMethodsResponseDto>(url);
      return response.data;
    },
    'Failed to fetch common payment methods',
  ),
  deletePaymentMethods: withErrorHandling(
    async (
      payload: InternalDeletePaymentMethodsRequestDto,
    ): Promise<InternalDeletePaymentMethodsResponseDto> => {
      const url = ApiDef.internal.settings.paymentMethods.delete();
      const response = await AxiosUtil.post<
        InternalDeletePaymentMethodsResponseDto,
        typeof payload
      >(url, payload);
      return response.data;
    },
    'Failed to delete payment methods',
  ),
  createPaymentMethods: withErrorHandling(
    async (
      payload: InternalCreatePaymentMethodsRequestDto,
    ): Promise<InternalCreatePaymentMethodsResponseDto> => {
      const url = ApiDef.internal.settings.paymentMethods.create();
      const response = await AxiosUtil.post<
        InternalCreatePaymentMethodsResponseDto,
        typeof payload
      >(url, payload);
      return response.data;
    },
    'Failed to create payment methods',
  ),
};
