import type {
  ECOrderTransporterCodeValue,
  ECSiteCodeValue,
  OrderStateCodeForSearch,
  OrderTransporterCodeValue,
} from '../../../shared/constants/const';
import { FormUtil } from '../../../utils/formUtil';
import type { CreateOrderFormType } from '../form/order-create-form';

export interface InternalGetECOrdersRequestDto {
  orderNo?: string;
  /**
   *
   */
  orderStateCode?: OrderStateCodeForSearch;
  custShopCode?: string;
  mallOrderNo?: string;
  shippingName?: string;
  itemNo?: string;
  gtinCode?: string;
  /**
   *
   */
  paymentMethodCode?: string;
  /**
   *
   */
  transporterCode?: OrderTransporterCodeValue;
  dateOrderFrom?: string;
  dateOrderTo?: string;
  isOrderError?: boolean;
  offset: number;
  limit: number;
}

export interface InternalGetECOrdersResponseDto {
  ecOrders: ECOrderDto[];
  totalCount: number;
}

export interface InternalCsvExportECOrdersRequestDto {
  exportFormatId: string;
  orderNo?: string;
  /**
   *
   */
  orderStateCode?: OrderStateCodeForSearch;
  custShopCode?: string;
  mallOrderNo?: string;
  shippingName?: string;
  itemNo?: string;
  gtinCode?: string;
  /**
   *
   */
  paymentMethodCode?: string;
  /**
   *
   */
  transporterCode?: OrderTransporterCodeValue;
  dateOrderFrom?: string;
  dateOrderTo?: string;
  isOrderError?: boolean;
}

export interface InternalCreateECOrderItemDto {
  ecItemNo: string;
  unitPrice?: number | null;
  qtyOrder: number;
}

export interface InternalCreateECOrderRequestDto {
  dateOrder?: string;
  orderNo: string;
  custShopCode: string;
  ecOrderItems: InternalCreateECOrderItemDto[];
  amtPointUsing?: number;
  amtDiscount?: number;
  amtShippingCharge?: number;
  amtCodCharge?: number;
  paymentMethodCode: string;
  isIssueReceipt: boolean;
  receiptIssueDate?: string;
  receiptAmount?: number;
  receiptAddress?: string;
  receiptTitle?: string;
  receiptNote?: string;
  toOverseas: boolean;
  shippingCountryCode?: string;
  shippingName: string;
  shippingNamePhonetic?: string;
  shippingZipCode: string;
  shippingPrefName: string;
  shippingAddress1: string;
  shippingAddress2?: string;
  shippingAddress3?: string;
  shippingPhone: string;
  shippingFax?: string;
  shippingCompanyName?: string;
  orderName: string;
  orderNamePhonetic?: string;
  orderZipCode: string;
  orderPrefName: string;
  orderAddress1: string;
  orderAddress2?: string;
  orderAddress3?: string;
  orderPhone: string;
  orderFax?: string;
  orderEMail?: string;
  orderCompanyName?: string;
  transporterCode: ECOrderTransporterCodeValue;
  dateDesiredDelivery?: string;
  deliveryTimeCode?: string;
  delivSlipIssueMethodCode: string;
  orderMemo?: string;
  shippingTagDescription?: string;
  orderOptionNo?: string;
}

export interface InternalUpsertOrderReceiptRequestDto {
  orderNo: string;
  custShopCode: string;
  dateReceipt?: string;
  amtReceipt?: number;
  receiptName?: string;
  honorific?: string;
  receiptDescription?: string;
}

export interface ECOrderDto {
  /**
   *
   */
  orderStateCode: OrderStateCodeForSearch;
  custOrderStateCode?: string | null;
  dateOrder: string | null;
  dateUpdateForShipping: string | null;
  orderNo: string;
  mallOrderNo: string | null;
  shipId: string;
  /**
   *
   */
  ecSiteCode: ECSiteCodeValue | null;
  ecSiteName: string | null;
  custShopCode: string;
  custShopName: string | null;
  shippingName: string;
  shippingZipCode: string | null;
  shippingPrefName: string | null;
  shippingAddress1: string | null;
  shippingAddress2: string | null;
  shippingAddress3: string | null;
  dateDesiredDelivery: string | null;
  itemNo: string | null;
  /**
   *
   */
  itemTypeCode: string | null;
  salesPageURL: string | null;
  setItems?: {
    itemNo: string;
    /**
     *
     */
    itemTypeCode: string | null;
    salesPageURL: string | null;
  }[];
  qtyTotal: number | null;
  amtPurchaseTotal: number | null;
  amtPaymentTotal: number | null;
  bundleNo: string | null;
  siteName: string | null;
  paymentMethodCode?: string;
  paymentMethodName?: string;
  /**
   *
   */
  transporterCode: string;
  transporterName: string | null;
  waitForConfirmReason: string | null;
  waitForConfirmFlag?: boolean;
  isAddressError?: boolean;
}

export interface InternalDeleteECOrdersRequestDto {
  ecOrders: DeleteECOrderDto[];
}

interface DeleteECOrderDto {
  orderNo: string;
  custShopCode: string;
}

export interface InternalDeleteECOrdersResponseDto {
  orderNo: string;
  custShopCode: string;
  deleted: boolean;
}

export interface InternalSetWaitForConfirmECOrdersRequestDto {
  waitForConfirmFlag: boolean;
  ecOrders: SetWaitForConfirmECOrderDto[];
}

interface SetWaitForConfirmECOrderDto {
  orderNo: string;
  custShopCode: string;
}

export interface InternalSetWaitForConfirmECOrdersResponseDto {
  orderNo: string;
  custShopCode: string;
  waitForConfirmFlag: boolean;
  success: boolean;
  error?: {
    message?: string;
    errorId?: string;
  };
}

export type InternalCsvImportEcOrdersErrorId =
  | 'CSV_001'
  | 'CSV_002'
  | 'CSV_003'
  | 'SYSTEM_002'
  | 'SYSTEM_MASTER_001';

export interface InternalCsvImportEcOrdersErrorDetail {
  rowNo?: number;
  error: {
    message: string;
    errorId?: InternalCsvImportEcOrdersErrorId;
  };
}

export interface InternalCsvImportEcOrdersRequestResponseDto {
  batchNo: string;
}

export type EcOrderBatchStatus = 'success' | 'processing' | 'failure';

export interface InternalGetCsvImportEcOrdersResultsRequestDto {
  batchNo?: string;
  offset?: number;
  limit?: number;
}

export interface InternalGetCsvImportEcOrdersResultDto {
  batchNo: string;
  status: EcOrderBatchStatus;
  ecSiteCode: ECSiteCodeValue;
  ecSiteName: string;
  custShopCode: string;
  custShopName?: string | null;
  importFormatID: string;
  importFormatName?: string | null;
  importFileName?: string | null;
  importDateTime?: string | null;
  orderCount?: number | null;
  csvRecordCount?: number | null;
}

export interface InternalGetCsvImportEcOrdersResultsResponseDto {
  results: InternalGetCsvImportEcOrdersResultDto[];
  totalCount: number;
}

export interface InternalCsvImportEcOrdersDetailError {
  rowNo: number;
  errorMessage: string;
}

export interface InternalCsvImportEcOrdersDetailResponseDto {
  batchNo: string;
  status: EcOrderBatchStatus;
  ecSiteCode: ECSiteCodeValue;
  ecSiteName: string;
  custShopCode: string;
  custShopName?: string | null;
  importFormatID: string;
  importFormatName?: string | null;
  importFileName?: string | null;
  importDateTime?: string | null;
  orderCount?: number | null;
  csvRecordCount?: number | null;
  importErrors: InternalCsvImportEcOrdersDetailError[];
}

export const convertCreateOrderFormToDto = (
  formData: CreateOrderFormType,
): InternalCreateECOrderRequestDto => {
  const requestBody: InternalCreateECOrderRequestDto = {
    orderNo: formData.orderNo,
    custShopCode: formData.custShopCode,
    ecOrderItems: formData.ecOrderItems.map((item) => {
      const unitPrice = FormUtil.parseOptionalNumber(item.unitPrice);
      return {
        ecItemNo: item.ecItemNo,
        qtyOrder: typeof item.qtyOrder === 'number' ? item.qtyOrder : Number(item.qtyOrder || 0),
        ...(unitPrice !== undefined ? { unitPrice } : {}),
      };
    }),
    paymentMethodCode: formData.paymentMethodCode,
    isIssueReceipt: formData.isIssueReceipt,
    toOverseas: formData.toOverseas,
    shippingName: formData.shippingName,
    shippingZipCode: formData.shippingZipCode,
    shippingPrefName: formData.shippingPrefName,
    shippingAddress1: formData.shippingAddress1,
    shippingPhone: formData.shippingPhone,
    orderName: formData.orderName,
    orderZipCode: formData.orderZipCode,
    orderPrefName: formData.orderPrefName,
    orderAddress1: formData.orderAddress1,
    orderPhone: formData.orderPhone,
    transporterCode: formData.transporterCode as ECOrderTransporterCodeValue,
    delivSlipIssueMethodCode: FormUtil.parseOptionalString(formData.delivSlipIssueMethodCode) ?? '',
  };

  const assignNumberField = <T extends keyof InternalCreateECOrderRequestDto>(
    key: T,
    value: number | undefined,
  ) => {
    if (value !== undefined) {
      requestBody[key] = value as InternalCreateECOrderRequestDto[T];
    }
  };

  assignNumberField('amtPointUsing', FormUtil.parseOptionalNumber(formData.amtPointUsing));
  assignNumberField('amtDiscount', FormUtil.parseOptionalNumber(formData.amtDiscount));
  assignNumberField('amtShippingCharge', FormUtil.parseOptionalNumber(formData.amtShippingCharge));
  assignNumberField('amtCodCharge', FormUtil.parseOptionalNumber(formData.amtCodCharge));

  const assignStringField = <T extends keyof InternalCreateECOrderRequestDto>(
    key: T,
    value: string | undefined,
  ) => {
    if (value) {
      requestBody[key] = value as InternalCreateECOrderRequestDto[T];
    }
  };

  assignStringField('dateOrder', FormUtil.parseOptionalString(formData.dateOrder));
  assignStringField(
    'dateDesiredDelivery',
    FormUtil.parseOptionalString(formData.dateDesiredDelivery),
  );
  assignStringField('shippingNamePhonetic', FormUtil.parseOptionalString(formData.shippingNamePhonetic));
  assignStringField('shippingAddress2', FormUtil.parseOptionalString(formData.shippingAddress2));
  assignStringField('shippingAddress3', FormUtil.parseOptionalString(formData.shippingAddress3));
  assignStringField('shippingFax', FormUtil.parseOptionalString(formData.shippingFax));
  assignStringField(
    'shippingCompanyName',
    FormUtil.parseOptionalString(formData.shippingCompanyName),
  );
  assignStringField('orderNamePhonetic', FormUtil.parseOptionalString(formData.orderNamePhonetic));
  assignStringField('orderAddress2', FormUtil.parseOptionalString(formData.orderAddress2));
  assignStringField('orderAddress3', FormUtil.parseOptionalString(formData.orderAddress3));
  assignStringField('orderFax', FormUtil.parseOptionalString(formData.orderFax));
  assignStringField('orderEMail', FormUtil.parseOptionalString(formData.orderEMail));
  assignStringField('orderCompanyName', FormUtil.parseOptionalString(formData.orderCompanyName));
  assignStringField('orderMemo', FormUtil.parseOptionalString(formData.orderMemo));
  assignStringField(
    'shippingTagDescription',
    FormUtil.parseOptionalString(formData.shippingTagDescription),
  );
  assignStringField('orderOptionNo', FormUtil.parseOptionalString(formData.orderOptionNo));

  const shippingCountry = FormUtil.parseOptionalString(formData.shippingCountryCode);
  if (formData.toOverseas && shippingCountry) {
    requestBody.shippingCountryCode = shippingCountry;
  }

  const deliveryTime = FormUtil.parseOptionalString(formData.deliveryTimeCode);
  if (deliveryTime) {
    requestBody.deliveryTimeCode = deliveryTime;
  }

  return requestBody;
};

export const convertCreateOrderFormToReceiptDto = (
  formData: CreateOrderFormType,
): InternalUpsertOrderReceiptRequestDto => {
  const requestBody: InternalUpsertOrderReceiptRequestDto = {
    orderNo: formData.orderNo,
    custShopCode: formData.custShopCode,
  };

  const receiptAmount = FormUtil.parseOptionalNumber(formData.receiptAmount);
  if (receiptAmount !== undefined) {
    requestBody.amtReceipt = receiptAmount;
  }

  const assignStringField = <T extends keyof InternalUpsertOrderReceiptRequestDto>(
    key: T,
    value: string | undefined,
  ) => {
    if (value) {
      requestBody[key] = value as InternalUpsertOrderReceiptRequestDto[T];
    }
  };

  assignStringField('dateReceipt', FormUtil.parseOptionalString(formData.receiptIssueDate));
  assignStringField('receiptName', FormUtil.parseOptionalString(formData.receiptAddress));
  assignStringField('honorific', FormUtil.parseOptionalString(formData.receiptTitle));
  assignStringField('receiptDescription', FormUtil.parseOptionalString(formData.receiptNote));

  return requestBody;
};
