import { ApiDef } from '../../../shared/constants/apiDef';
import { type ApiResponse, AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type {
  InternalCreateEcCustomerRequestDto,
  InternalCreateEcCustomerResponseDto,
  InternalEcCustomerIdAutoNumberingResponseDto,
  InternalGetEcCustomerDetailResponseDto,
  InternalGetEcCustomersRequestDto,
  InternalGetEcCustomersResponseDto,
  InternalImportEcCustomersResponseDto,
  InternalUpdateEcCustomerRequestDto,
  InternalUpdateEcCustomerResponseDto,
} from './dtos/dto';

export const deliveriesApi = {
  getEcCustomers: withErrorHandling(
    async (
      params: InternalGetEcCustomersRequestDto,
    ): Promise<InternalGetEcCustomersResponseDto> => {
      const url = ApiDef.internal.settings.ecCustomers.list();
      const response = await AxiosUtil.get<InternalGetEcCustomersResponseDto>(url, { params });
      return response.data;
    },
    'Failed to fetch ec customers',
  ),
  getEcCustomerIdAutoNumbering: withErrorHandling(
    async (): Promise<InternalEcCustomerIdAutoNumberingResponseDto> => {
      const url = ApiDef.internal.settings.ecCustomers.idAutoNumbering();
      const response = await AxiosUtil.get<InternalEcCustomerIdAutoNumberingResponseDto>(url);
      return response.data;
    },
    'Failed to fetch ec customer id auto numbering setting',
  ),
  createEcCustomer: withErrorHandling(
    async (
      payload: InternalCreateEcCustomerRequestDto,
    ): Promise<InternalCreateEcCustomerResponseDto> => {
      const url = ApiDef.internal.settings.ecCustomers.create();
      const response = await AxiosUtil.post<InternalCreateEcCustomerResponseDto, typeof payload>(
        url,
        payload,
      );
      return response.data;
    },
    'Failed to create ec customer',
  ),
  getEcCustomerDetail: withErrorHandling(
    async (ecCustomerCode: string): Promise<InternalGetEcCustomerDetailResponseDto> => {
      const url = ApiDef.internal.settings.ecCustomers.detail(ecCustomerCode);
      const response = await AxiosUtil.get<InternalGetEcCustomerDetailResponseDto>(url);
      return response.data;
    },
    'Failed to fetch ec customer detail',
  ),
  updateEcCustomer: withErrorHandling(
    async ({
      ecCustomerCode,
      payload,
    }: {
      ecCustomerCode: string;
      payload: InternalUpdateEcCustomerRequestDto;
    }): Promise<InternalUpdateEcCustomerResponseDto> => {
      const url = ApiDef.internal.settings.ecCustomers.update(ecCustomerCode);
      const response = await AxiosUtil.put<InternalUpdateEcCustomerResponseDto, typeof payload>(
        url,
        payload,
      );
      return response.data;
    },
    'Failed to update ec customer',
  ),
  importEcCustomersCsv: withErrorHandling(
    async (params: {
      characterEncoding: string;
      csvFile: File;
    }): Promise<ApiResponse<InternalImportEcCustomersResponseDto | null>> => {
      const formData = new FormData();
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('csvFile', params.csvFile);

      return AxiosUtil.post<InternalImportEcCustomersResponseDto | null>(
        ApiDef.internal.settings.ecCustomers.csvImport(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          validateStatus: (status) => status === 201 || status === 400,
        },
      );
    },
    'Failed to import ec customers CSV',
  ),
};
