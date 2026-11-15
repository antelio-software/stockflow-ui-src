import { t } from 'i18next';
import { ApiDef } from '../../shared/constants/apiDef';
import { type ApiResponse, AxiosUtil, withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  InternalCreateECOrderRequestDto,
  InternalCsvExportECOrdersRequestDto,
  InternalCsvImportEcOrdersDetailResponseDto,
  InternalCsvImportEcOrdersErrorDetail,
  InternalCsvImportEcOrdersRequestResponseDto,
  InternalDeleteECOrdersRequestDto,
  InternalDeleteECOrdersResponseDto,
  InternalGetCsvImportEcOrdersResultsRequestDto,
  InternalGetCsvImportEcOrdersResultsResponseDto,
  InternalGetECOrdersResponseDto,
  InternalSetWaitForConfirmECOrdersRequestDto,
  InternalSetWaitForConfirmECOrdersResponseDto,
  InternalUpsertOrderReceiptRequestDto,
} from './dtos/ec-order-dto';
import type {
  InternalGetECOrderDetailRequestDto,
  InternalGetECOrderDetailResponseDto,
  InternalUpdateECOrderRequestDto,
} from './dtos/ec-order-update-dto';
import type {
  InternalGetECOrderIncludingListRequestDto,
  InternalGetECOrderIncludingListResponseDto,
  InternalSetECOrderIncludingRequestDto,
  InternalSetECOrderIncludingResponseDto,
} from './dtos/order-including-dto';
import type {
  InternalCsvExportShippedRequestDto,
  InternalGetShippedRequestDto,
  InternalGetShippedResponseDto,
} from './dtos/order-shipped-dto';
import type { SearchOrdersConditionFormType } from './form/order-create-form';

export const orderApi = {
  getOrders: withErrorHandling(
    async (condition: SearchOrdersConditionFormType): Promise<InternalGetECOrdersResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(condition);
      const url = `${ApiDef.internal.order.list()}${queryString}`;

      const response = await AxiosUtil.get<InternalGetECOrdersResponseDto>(url);

      return response.data;
    },
    'Failed to fetch orders',
  ),
  getShippedOrders: withErrorHandling(
    async (params: InternalGetShippedRequestDto): Promise<InternalGetShippedResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.order.shipped.list()}${queryString}`;
      const response = await AxiosUtil.get<InternalGetShippedResponseDto>(url);
      return response.data;
    },
    'Failed to fetch shipped orders',
  ),

  csvExportShipped: withErrorHandling(
    async (params: InternalCsvExportShippedRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.order.shipped.csvExport()}${queryString}`;
      const res = await AxiosUtil.get<Blob>(url, { responseType: 'blob' });
      return res.data;
    },
    'Failed to export shipped orders CSV',
  ),

  downloadShippedDelivSlipPdf: withErrorHandling(
    async (custShopCode: string, orderNo: string): Promise<Blob> => {
      const url = ApiDef.internal.order.shipped.delivSlipPdf(custShopCode, orderNo);
      const res = await AxiosUtil.get<Blob>(url, { responseType: 'blob' });
      return res.data;
    },
    'Failed to download shipped deliv slip PDF',
  ),

  deleteOrders: withErrorHandling(
    async (
      requestBody: InternalDeleteECOrdersRequestDto,
    ): Promise<InternalDeleteECOrdersResponseDto[]> => {
      const url = ApiDef.internal.order.delete();

      const response = await AxiosUtil.post<InternalDeleteECOrdersResponseDto[]>(url, requestBody);

      return response.data;
    },
    'Failed to delete orders',
  ),

  getCsvImportResults: withErrorHandling(
    async (
      body: InternalGetCsvImportEcOrdersResultsRequestDto,
    ): Promise<InternalGetCsvImportEcOrdersResultsResponseDto> => {
      const requestBody: InternalGetCsvImportEcOrdersResultsRequestDto = {
        batchNo: body.batchNo,
        offset: body.offset ?? 0,
        limit: body.limit ?? 50,
      };

      const response = await AxiosUtil.post<InternalGetCsvImportEcOrdersResultsResponseDto>(
        ApiDef.internal.order.csvImportResults(),
        requestBody,
      );

      return response.data;
    },
    'Failed to fetch order import history',
  ),

  getCsvImportResultDetail: withErrorHandling(
    async (batchNo: string): Promise<InternalCsvImportEcOrdersDetailResponseDto> => {
      const response = await AxiosUtil.get<InternalCsvImportEcOrdersDetailResponseDto>(
        ApiDef.internal.order.csvImportResultDetail(batchNo),
      );
      return response.data;
    },
    'Failed to fetch order import result detail',
  ),

  updateWaitForConfirmOrders: withErrorHandling(
    async (
      requestBody: InternalSetWaitForConfirmECOrdersRequestDto,
    ): Promise<InternalSetWaitForConfirmECOrdersResponseDto[]> => {
      const url = ApiDef.internal.order.waitForConfirm();

      const response = await AxiosUtil.post<InternalSetWaitForConfirmECOrdersResponseDto[]>(
        url,
        requestBody,
        {
          validateStatus: (status) => (status ?? 0) < 500,
        },
      );

      return response.data;
    },
    'Failed to set wait for confirm orders',
  ),

  csvExportOrders: withErrorHandling(
    async (params: InternalCsvExportECOrdersRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.order.csvExport()}${queryString}`;

      const res = await AxiosUtil.get<Blob>(url, {
        responseType: 'blob',
      });

      return res.data;
    },
    'Failed to export orders CSV',
  ),

  csvImportRequest: withErrorHandling(
    async (params: {
      importFormatId: string;
      characterEncoding: string;
      ecOrderCsv: File;
      itemCsv?: File | null;
    }): Promise<
      ApiResponse<
        InternalCsvImportEcOrdersRequestResponseDto | InternalCsvImportEcOrdersErrorDetail[]
      >
    > => {
      const formData = new FormData();
      formData.append('importFormatID', params.importFormatId);
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('ecOrderCSV', params.ecOrderCsv);
      if (params.itemCsv) {
        formData.append('itemCSV', params.itemCsv);
      }

      const res = await AxiosUtil.post<
        InternalCsvImportEcOrdersRequestResponseDto | InternalCsvImportEcOrdersErrorDetail[]
      >(ApiDef.internal.order.csvImportRequest(), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // 202: accepted (even if errors exist), 400: validation errors with row details
        validateStatus: (status) => status === 202 || status === 400,
      });
      return res;
    },
    t('order.import-create:toast.uploadFailed'),
  ),

  csvImportExecute: withErrorHandling(
    async (params: {
      batchNo: string;
      importFormatId: string;
      characterEncoding: string;
      ecOrderCsv: File;
      itemCsv?: File | null;
    }): Promise<void> => {
      const formData = new FormData();
      formData.append('batchNo', params.batchNo);
      formData.append('importFormatID', params.importFormatId);
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('ecOrderCSV', params.ecOrderCsv);
      if (params.itemCsv) {
        formData.append('itemCSV', params.itemCsv);
      }

      await AxiosUtil.post<void>(ApiDef.internal.order.csvImportExecute(), formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
    t('order.import-create:toast.uploadFailed'),
  ),

  getCsvImportTemplate: withErrorHandling(async (importFormatId: string): Promise<Blob> => {
    const res = await AxiosUtil.get<Blob>(ApiDef.internal.order.csvImportTemplate(importFormatId), {
      responseType: 'blob',
    });
    return res.data;
  }, t('order.import-create:toast.templateDownloadFailed')),

  createOrder: withErrorHandling(
    async (requestBody: InternalCreateECOrderRequestDto): Promise<void> => {
      const url = ApiDef.internal.order.create();
      await AxiosUtil.post<void>(url, requestBody);
    },
    'Failed to create order',
  ),

  upsertOrderReceipt: withErrorHandling(
    async (requestBody: InternalUpsertOrderReceiptRequestDto): Promise<void> => {
      const url = ApiDef.internal.order.receipt.upsert();
      await AxiosUtil.post<void>(url, requestBody);
    },
    'Failed to upsert order receipt',
  ),

  deleteOrderDetail: withErrorHandling(async (ecId: string): Promise<void> => {
    const url = ApiDef.internal.order.deleteDetail(ecId);
    await AxiosUtil.delete<void>(url);
  }, 'Failed to delete order detail'),

  getOrderDetail: withErrorHandling(
    async (
      params: InternalGetECOrderDetailRequestDto,
    ): Promise<InternalGetECOrderDetailResponseDto> => {
      const url = ApiDef.internal.order.detail();
      const response = await AxiosUtil.post<InternalGetECOrderDetailResponseDto>(url, params);
      return response.data;
    },
    'Failed to fetch order detail',
  ),

  updateOrder: withErrorHandling(
    async (requestBody: InternalUpdateECOrderRequestDto): Promise<void> => {
      const url = ApiDef.internal.order.update();
      await AxiosUtil.post<void>(url, requestBody);
    },
    'Failed to update order',
  ),

  getIncludingList: withErrorHandling(
    async (
      params: InternalGetECOrderIncludingListRequestDto,
    ): Promise<InternalGetECOrderIncludingListResponseDto> => {
      const query = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.order.includingList()}${query}`;
      const response = await AxiosUtil.get<InternalGetECOrderIncludingListResponseDto>(url);
      return response.data;
    },
    'Failed to fetch including list',
  ),
  setIncluding: withErrorHandling(
    async (
      requestBody: InternalSetECOrderIncludingRequestDto,
    ): Promise<InternalSetECOrderIncludingResponseDto[]> => {
      const url = ApiDef.internal.order.includingEntry();
      const response = await AxiosUtil.post<InternalSetECOrderIncludingResponseDto[]>(
        url,
        requestBody,
      );
      return response.data;
    },
    'Failed to set order including',
  ),
};
