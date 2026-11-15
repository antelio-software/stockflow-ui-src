import AxiosUtil, { withErrorHandling } from '../../utils/axiosUtil';
import { ApiDef } from '../constants/apiDef';
import type {
  InternalGetArrivalTransporterTypeCodeResponseDto,
  InternalGetDelivSlipIssueMethodResponseDto,
  InternalGetDeliveryTimeResponseDto,
  InternalGetEcOrderStateCodeResponseDto,
  InternalGetEcSiteCodeResponseDto,
  InternalGetItemGroupCodeResponseDto,
  InternalGetItemNoNonSetItemResponseDto,
  InternalGetItemNoResponseDto,
  InternalGetItemTypeCodeResponseDto,
  InternalGetOptionWrappingCodeResponseDto,
  InternalGetPaymentMethodResponseDto,
  InternalGetPrefNameResponseDto,
  InternalGetSiteCodeResponseDto,
  InternalGetTransporterCodeB2BResponseDto,
  InternalGetTransporterCodeB2CResponseDto,
  InternalGetTransporterCodeResponseDto,
} from './dto';

const fetchSystemMaster = async <T>(endpoint: string): Promise<T[]> => {
  const response = await AxiosUtil.get<T[]>(endpoint);
  return response.data;
};

const createSystemMasterFetcher = <T>(endpointFactory: () => string, errorMessage: string) =>
  withErrorHandling(
    async (): Promise<T[]> => fetchSystemMaster<T>(endpointFactory()),
    errorMessage,
  );

export const systemMastersApi = {
  getItemTypeCodes: createSystemMasterFetcher<InternalGetItemTypeCodeResponseDto>(
    ApiDef.internal.systemMasters.itemTypes,
    'Failed to fetch item type codes',
  ),
  getItemGroupCodes: createSystemMasterFetcher<InternalGetItemGroupCodeResponseDto>(
    ApiDef.internal.systemMasters.itemGroups,
    'Failed to fetch item group codes',
  ),
  getEcSiteCodes: createSystemMasterFetcher<InternalGetEcSiteCodeResponseDto>(
    ApiDef.internal.systemMasters.ecSites,
    'Failed to fetch ec site codes',
  ),
  getSiteCodes: createSystemMasterFetcher<InternalGetSiteCodeResponseDto>(
    ApiDef.internal.systemMasters.siteCodes,
    'Failed to fetch site codes',
  ),
  getTransporterCodes: createSystemMasterFetcher<InternalGetTransporterCodeResponseDto>(
    ApiDef.internal.systemMasters.transporterCodes,
    'Failed to fetch transporter codes',
  ),
  getArrivalTransporterTypeCodes:
    createSystemMasterFetcher<InternalGetArrivalTransporterTypeCodeResponseDto>(
      ApiDef.internal.systemMasters.arrivalTransporterTypeCodes,
      'Failed to fetch arrival transporter type codes',
    ),
  getPrefNames: createSystemMasterFetcher<InternalGetPrefNameResponseDto>(
    ApiDef.internal.systemMasters.prefNames,
    'Failed to fetch prefecture names',
  ),
  getEcOrderStateCodes: createSystemMasterFetcher<InternalGetEcOrderStateCodeResponseDto>(
    ApiDef.internal.systemMasters.ecOrderStateCodes,
    'Failed to fetch ec order state codes',
  ),
  getOptionWrappingCodes: createSystemMasterFetcher<InternalGetOptionWrappingCodeResponseDto>(
    ApiDef.internal.systemMasters.optionWrappingCodes,
    'Failed to fetch option wrapping codes',
  ),
  getTransporterCodesB2B: createSystemMasterFetcher<InternalGetTransporterCodeB2BResponseDto>(
    ApiDef.internal.systemMasters.transporterCodesB2B,
    'Failed to fetch transporter codes (B2B)',
  ),
  getTransporterCodesB2C: createSystemMasterFetcher<InternalGetTransporterCodeB2CResponseDto>(
    ApiDef.internal.systemMasters.transporterCodesB2C,
    'Failed to fetch transporter codes (B2C)',
  ),
  getDelivSlipIssueMethods: createSystemMasterFetcher<InternalGetDelivSlipIssueMethodResponseDto>(
    ApiDef.internal.systemMasters.delivSlipIssueMethods,
    'Failed to fetch deliv slip issue methods',
  ),
  getDeliveryTimes: withErrorHandling(
    async (transporterCode: string): Promise<InternalGetDeliveryTimeResponseDto[]> =>
      fetchSystemMaster<InternalGetDeliveryTimeResponseDto>(
        ApiDef.internal.systemMasters.deliveryTimes(transporterCode),
      ),
    'Failed to fetch delivery times',
  ),
  getPaymentMethods: createSystemMasterFetcher<InternalGetPaymentMethodResponseDto>(
    ApiDef.internal.systemMasters.paymentMethods,
    'Failed to fetch payment methods',
  ),
  getItemNo: withErrorHandling(
    async (params: {
      limit: number;
      offset: number;
      itemNo?: string;
      itemName?: string;
    }): Promise<InternalGetItemNoResponseDto[]> =>
      fetchSystemMaster<InternalGetItemNoResponseDto>(ApiDef.internal.systemMasters.itemNo(params)),
    'Failed to fetch item codes',
  ),
  getItemNoNonSetItem: createSystemMasterFetcher<InternalGetItemNoNonSetItemResponseDto>(
    ApiDef.internal.systemMasters.itemNoNonSetItem,
    'Failed to fetch item codes (non-set items)',
  ),
};
