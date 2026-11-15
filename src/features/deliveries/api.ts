import { t } from 'i18next';
import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type { InternalCreateDeliveryRequestDto } from './dtos/delivery-create-dto';
import type { InternalDeliveryCsvImportResponseDto } from './dtos/delivery-import-dto';
import type {
  DeliveryInstructionStatus,
  InternalCsvExportDeliveryInstructionsRequestDto,
  InternalDeliveryInstructionRowDto,
  InternalGetDeliveryInstructionsRequestDto,
  InternalGetDeliveryInstructionsResponseDto,
} from './dtos/delivery-instruction-dto';

type DeliveryInstructionIdentifier = {
  orderNo: string;
};

export const deliveryApi = {
  getDeliveryInstructions: withErrorHandling(
    async (
      params: InternalGetDeliveryInstructionsRequestDto,
    ): Promise<InternalGetDeliveryInstructionsResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.delivery.instructions.list()}${queryString}`;
      const res = await AxiosUtil.get<InternalGetDeliveryInstructionsResponseDto>(url);
      return res.data;
    },
    'Failed to fetch delivery instructions',
  ),

  deleteDeliveryInstruction: withErrorHandling(async (orderNo: string): Promise<void> => {
    const url = ApiDef.internal.delivery.instructions.delete(orderNo);
    await AxiosUtil.delete<void>(url);
  }, 'Failed to delete delivery instruction'),

  deleteDeliveryInstructions: withErrorHandling(async (orderNos: string[]): Promise<void> => {
    const url = ApiDef.internal.delivery.instructions.bulkDelete();
    await AxiosUtil.put<void>(url, { orderNos });
  }, 'Failed to bulk delete delivery instructions'),
  createDeliveryInstruction: withErrorHandling(
    async (requestBody: InternalCreateDeliveryRequestDto): Promise<void> => {
      const url = ApiDef.internal.delivery.instructions.create();
      await AxiosUtil.post<void>(url, requestBody);
    },
    'Failed to create delivery instruction',
  ),
  uploadDeliveryCsv: withErrorHandling(
    async (params: {
      custShopCode: string;
      characterEncoding: string;
      csvFile: File;
    }) => {
      const formData = new FormData();
      formData.append('custShopCode', params.custShopCode);
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('csvFile', params.csvFile);

      const res = await AxiosUtil.post<InternalDeliveryCsvImportResponseDto>(
        ApiDef.internal.delivery.csvImport(),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          validateStatus: (status) => (status ?? 0) < 500,
        },
      );
      return res.data;
    },
    t('delivery.import-create:toast.uploadFailed'),
  ),
  csvExportDeliveryInstructions: withErrorHandling(
    async (params: InternalCsvExportDeliveryInstructionsRequestDto): Promise<Blob> => {
      const { exportFormatId, ...filters } = params;
      const queryParams = {
        exportFormatId: exportFormatId,
        ...filters,
      } as Record<string, string | number | boolean | undefined>;
      const queryString = SearchUtil.buildApiQueryString(queryParams);
      const url = `${ApiDef.internal.delivery.instructions.csvExport()}${queryString}`;
      const res = await AxiosUtil.get<Blob>(url, {
        responseType: 'blob',
      });
      return res.data;
    },
    'Failed to export delivery instructions CSV',
  ),
};

export type {
  DeliveryInstructionIdentifier,
  DeliveryInstructionStatus,
  InternalDeliveryInstructionRowDto,
};
