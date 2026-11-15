import { t } from 'i18next';
import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  CancelArrivalPlanRequestDto,
  CancelArrivalPlanResponseDto,
} from './dtos/arrival-cancel-dto';
import type { InternalCsvCreateArrivalResponseDto } from './dtos/arrival-csv-import-dto';
import type {
  InternalCsvExportArrivalHistoryRequestDto,
  InternalGetArrivalHistoryResponseDto,
} from './dtos/arrival-history-dto';
import type { InternalGetPdfItemLabelRequestDto } from './dtos/arrival-item-label-dto';
import type {
  InternalCancelPOLabelRequestDto,
  InternalCancelPOLabelResponseDto,
  InternalGetPdfPOLabelMultiRequestDto,
  InternalGetPdfPOLabelSingleRequestDto,
} from './dtos/arrival-outer-label-dto';
import type {
  CreateArrivalPlanRequestDto,
  CreateArrivalPlanResponseDto,
} from './dtos/arrival-plan-create-dto';
import type {
  InternalCsvExportArrivalPlansRequestDto,
  InternalGetArrivalPlansResponseDto,
} from './dtos/arrival-plan-dto';
import type {
  UpdateArrivalPlanRequestDto,
  UpdateArrivalPlanResponseDto,
} from './dtos/arrival-plan-update-dto';
import type {
  SearchArrivalHistoryConditionFormType,
  SearchArrivalPlansConditionFormType,
} from './form';

export const arrivalApi = {
  getArrivalPlans: withErrorHandling(
    async (
      condition: SearchArrivalPlansConditionFormType,
    ): Promise<InternalGetArrivalPlansResponseDto> => {
      const { poStateCode: _poStateCode, ...rest } = condition;
      const params = { ...rest, viewStateCode: '30' as const };
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.arrival.list()}${queryString}`;

      const res = await AxiosUtil.get<{
        itemPOs: InternalGetArrivalPlansResponseDto['itemPOPlans'];
        totalCount: number;
      }>(url, {
        validateStatus: (status) => status === 200 || status === 404 || status === 422,
      });
      if (res.status === 404 || res.status === 422) {
        return { itemPOPlans: [], totalCount: 0 };
      }
      return { itemPOPlans: res.data.itemPOs, totalCount: res.data.totalCount };
    },
    'Failed to fetch arrival plans',
  ),
  getArrivalHistory: withErrorHandling(
    async (
      condition: SearchArrivalHistoryConditionFormType,
    ): Promise<InternalGetArrivalHistoryResponseDto> => {
      const params = { ...condition, viewStateCode: '50' as const };
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.arrival.list()}${queryString}`;

      const res = await AxiosUtil.get<{
        itemPOs: import('./dtos/arrival-plan-dto').ItemPOInboundDto[];
        totalCount: number;
      }>(url, {
        validateStatus: (status) => status === 200 || status === 404 || status === 422,
      });
      if (res.status === 404 || res.status === 422) {
        return { itemPOArrivals: [], totalCount: 0 };
      }
      return { itemPOArrivals: res.data.itemPOs, totalCount: res.data.totalCount };
    },
    'Failed to fetch arrival history',
  ),
  exportArrivalHistory: withErrorHandling(
    async (params: InternalCsvExportArrivalHistoryRequestDto): Promise<Blob> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.arrival.csvExportArrivals()}${queryString}`;
      const res = await AxiosUtil.get<Blob>(url, { responseType: 'blob' });
      return res.data;
    },
    'Failed to export arrival history',
  ),
  exportArrivalPlans: withErrorHandling(
    async (params: InternalCsvExportArrivalPlansRequestDto): Promise<Blob> => {
      const { poStateCode: _poStateCode, ...rest } =
        params as InternalCsvExportArrivalPlansRequestDto & {
          poStateCode?: string;
        };
      const queryString = SearchUtil.buildApiQueryString(rest);
      const url = `${ApiDef.internal.arrival.csvExportPlans()}${queryString}`;
      const res = await AxiosUtil.get<Blob>(url, { responseType: 'blob' });
      return res.data;
    },
    'Failed to export arrival plans',
  ),
  cancelArrivalPlans: withErrorHandling(
    async (requestBody: CancelArrivalPlanRequestDto): Promise<CancelArrivalPlanResponseDto> => {
      const url = ApiDef.internal.arrival.cancel();
      const res = await AxiosUtil.post<CancelArrivalPlanResponseDto>(url, requestBody);
      return res.data;
    },
    'Failed to cancel arrival plans',
  ),
  createArrivalPlan: withErrorHandling(
    async (requestBody: CreateArrivalPlanRequestDto): Promise<CreateArrivalPlanResponseDto> => {
      const url = ApiDef.internal.arrival.create();
      const res = await AxiosUtil.post<CreateArrivalPlanResponseDto>(url, requestBody);
      return res.data;
    },
    t('arrival.create:form.apiError.createFailed'),
  ),
  updateArrivalPlan: withErrorHandling(
    async (
      itemPONo: string,
      requestBody: UpdateArrivalPlanRequestDto,
    ): Promise<UpdateArrivalPlanResponseDto> => {
      const url = ApiDef.internal.arrival.update(itemPONo);
      const res = await AxiosUtil.put<UpdateArrivalPlanResponseDto>(url, requestBody);
      return res.data;
    },
    t('arrival.plan-update:form.apiError.updateFailed'),
  ),
  csvImport: withErrorHandling(
    async (params: {
      characterEncoding: string;
      csvFile: File;
    }): Promise<InternalCsvCreateArrivalResponseDto> => {
      const formData = new FormData();
      formData.append('characterEncoding', params.characterEncoding);
      formData.append('csvFile', params.csvFile);

      const res = await AxiosUtil.post<InternalCsvCreateArrivalResponseDto>(
        ApiDef.internal.arrival.csvImport(),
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
    t('arrival.import-create:toast.uploadFailed'),
  ),
  downloadItemLabelPdf: withErrorHandling(
    async (requestBody: InternalGetPdfItemLabelRequestDto): Promise<Blob> => {
      const url = ApiDef.internal.arrival.itemLabel.download();
      const res = await AxiosUtil.post<Blob>(url, requestBody, {
        responseType: 'blob',
      });
      return res.data;
    },
    'Failed to download item label PDF',
  ),
  downloadOuterLabelSinglePdf: withErrorHandling(
    async (requestBody: InternalGetPdfPOLabelSingleRequestDto): Promise<Blob> => {
      const url = ApiDef.internal.arrival.poLabel.downloadSingle();
      const res = await AxiosUtil.post<Blob>(url, requestBody, {
        responseType: 'blob',
      });
      return res.data;
    },
    'Failed to download outer label PDF',
  ),
  downloadOuterLabelMultiPdf: withErrorHandling(
    async (requestBody: InternalGetPdfPOLabelMultiRequestDto): Promise<Blob> => {
      const url = ApiDef.internal.arrival.poLabel.downloadMulti();
      const res = await AxiosUtil.post<Blob>(url, requestBody, {
        responseType: 'blob',
      });
      return res.data;
    },
    'Failed to download outer label PDF',
  ),
  cancelOuterLabel: withErrorHandling(
    async (
      requestBody: InternalCancelPOLabelRequestDto,
    ): Promise<InternalCancelPOLabelResponseDto[]> => {
      const url = ApiDef.internal.arrival.poLabel.cancel();
      const res = await AxiosUtil.post<InternalCancelPOLabelResponseDto[]>(url, requestBody, {
        validateStatus: (status) => (status ?? 0) < 400 || status === 404,
      });
      return res.data;
    },
    'Failed to cancel outer label',
  ),
};
