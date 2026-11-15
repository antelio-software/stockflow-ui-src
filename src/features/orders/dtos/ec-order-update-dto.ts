import type {
  ECOrderTransporterCodeValue,
  OrderStateCodeForSearch,
} from '../../../shared/constants/const';
import { FormUtil } from '../../../utils/formUtil';
import type { UpdateOrderFormType } from '../form/order-update-form';
import type { UpdateOrderItemFormType } from '../form/order-update-form';

// ========================================
// Order Detail DTOs (GET)
// ========================================

export interface ECOrderItemDetailDto {
  /**
   * EC_ID
   */
  ecId: string;
  parentCustOrderNo?: string | null;
  siteAllocateState?: string | null;
  custOrderNo?: string | null;
  itemNo?: string | null;
  gtinCode?: string | null;
  itemName?: string | null;
  salesPageURL?: string | null;
  unitPrice?: number | null;
  qtyOrder?: number | null;
  qtySiteAllocate?: number | null;
}

export interface InternalGetECOrderDetailRequestDto {
  orderNo: string;
  custShopCode: string;
}

export interface InternalGetECOrderDetailResponseDto {
  orderNo: string;
  dateOrder: string;
  custShopCode: string;
  orderStateCode?: OrderStateCodeForSearch | null;
  custOrderStateCode?: string | null;
  mallOrderNo?: string | null;
  pickingNo?: string | null;
  details: ECOrderItemDetailDto[];
  amtPurchaseTotal?: number | null;
  amtPointUsing?: number | null;
  amtCouponUsing?: number | null;
  amtDiscount?: number | null;
  taxCost?: number | null;
  amtTotal?: number | null;
  amtShippingCharge?: number | null;
  amtCodCharge?: number | null;
  amtWrappingCharge?: number | null;
  amtSundryCharge?: number | null;
  amtPaymentTotal?: number | null;
  paymentMethodCode?: string | null;
  cntPurchased?: number | null;
  cntSubscription?: number | null;
  isIssueReceipt?: boolean | null;
  dateReceipt?: string | null;
  amtReceipt?: number | null;
  receiptName?: string | null;
  honorific?: string | null;
  receiptDescription?: string | null;
  toOverseas: boolean;
  shippingName: string;
  shippingNamePhonetic?: string | null;
  shippingZipCode: string;
  shippingPrefName: string;
  shippingAddress1: string;
  shippingAddress2?: string | null;
  shippingAddress3?: string | null;
  shippingPhone: string;
  shippingFax?: string | null;
  shippingCompanyName?: string | null;
  shippingCountryCode?: string | null;
  orderName: string;
  orderNamePhonetic?: string | null;
  orderZipCode: string;
  orderPrefName: string;
  orderAddress1: string;
  orderAddress2?: string | null;
  orderAddress3?: string | null;
  orderPhone: string;
  orderFax?: string | null;
  orderEMail?: string | null;
  orderCompanyName?: string | null;
  orderCountryCode?: string | null;
  transporterCode?: string | null;

  transInvNo?: string;
  dateDesiredDelivery?: string | null;
  deliveryTimeCode?: string | null;
  delivSlipIssueMethodCode?: string | null;
  desiredDeliveryName?: string | null;
  orderMemo?: string | null;
  shippingTagDescription?: string | null;
  orderOptionNo?: string | null;
  waitForConfirmFlag?: boolean | null;
  waitForConfirmReason?: string | null;
  headText10?: string | null;
  headText11?: string | null;
  headText12?: string | null;
  headText13?: string | null;
  headText14?: string | null;

  siteName?: string | null;
}

// ========================================
// Order Update DTOs (PUT)
// ========================================

export interface CreateECOrderItemDto {
  ecItemNo: string;
  unitPrice?: number | null;
  qtyOrder: number;
}

export interface UpdateECOrderItemDto {
  ecItemNo: string;
  custOrderNo: string;
  qtyChange: number;
}

export interface InternalUpdateECOrderRequestDto {
  orderNo: string;
  custShopCode: string;
  addECOrderItems: CreateECOrderItemDto[];
  updateECOrderItems: UpdateECOrderItemDto[];
  amtPurchaseTotal: number;
  amtPointUsing: number;
  amtCouponUsing: number;
  amtDiscount: number;
  taxCost: number;
  amtTotal: number;
  amtShippingCharge: number;
  amtCodCharge: number;
  amtWrappingCharge: number;
  amtSundryCharge: number;
  amtPaymentTotal: number;
  paymentMethodCode?: string;
  isIssueReceipt: boolean;
  dateReceipt?: string;
  amtReceipt?: number;
  receiptName?: string;
  honorific?: string;
  receiptDescription?: string;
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
  transInvNo?: string;
  transporterCode: ECOrderTransporterCodeValue;
  dateDesiredDelivery?: string;
  deliveryTimeCode?: string;
  delivSlipIssueMethodCode: string;
  orderMemo?: string;
  shippingTagDescription?: string;
  orderOptionNo?: string;
  waitForConfirmFlag?: boolean;
  waitForConfirmReason?: string;
  headText10?: string;
  headText11?: string;
  headText12?: string;
  headText13?: string;
  headText14?: string;
}

export const convertUpdateOrderFormToDto = (
  formData: UpdateOrderFormType,
  {
    orderNo,
    custShopCode,
  }: {
    orderNo: string;
    custShopCode: string;
  },
): InternalUpdateECOrderRequestDto => {
  const addECOrderItems: CreateECOrderItemDto[] = [];
  const updateECOrderItems: UpdateECOrderItemDto[] = [];

  for (const item of formData.updateOrderItems) {
    if (item.isNew) {
      const ecItemNo = FormUtil.parseOptionalString(item.itemNo);
      if (!ecItemNo) {
        continue;
      }
      const qtyOrder =
        typeof item.qtyOrder === 'number' ? item.qtyOrder : Number(item.qtyOrder || 0);
      const unitPrice = FormUtil.parseOptionalNumber(item.unitPrice);
      const createItem: CreateECOrderItemDto = {
        ecItemNo,
        qtyOrder,
      };
      if (unitPrice !== undefined) {
        createItem.unitPrice = unitPrice;
      }
      addECOrderItems.push(createItem);
      continue;
    }

    const ecItemNo = FormUtil.parseOptionalString(item.itemNo);
    const custOrderNo = FormUtil.parseOptionalString(item.custOrderNo);
    if (!ecItemNo || !custOrderNo) {
      continue;
    }
    const currentQty =
      typeof item.qtyOrder === 'number' ? item.qtyOrder : Number(item.qtyOrder || 0);
    if (currentQty === item.originalQtyOrder) {
      continue;
    }
    const qtyChange = currentQty;
    updateECOrderItems.push({
      ecItemNo,
      custOrderNo,
      qtyChange,
    });
  }

  const requestBody: InternalUpdateECOrderRequestDto = {
    orderNo,
    custShopCode,
    addECOrderItems,
    updateECOrderItems,
    amtPurchaseTotal: formData.amtPurchaseTotal,
    amtPointUsing: formData.amtPointUsing,
    amtCouponUsing: formData.amtCouponUsing,
    amtDiscount: formData.amtDiscount,
    taxCost: formData.taxCost,
    amtTotal: formData.amtTotal,
    amtShippingCharge: formData.amtShippingCharge,
    amtCodCharge: formData.amtCodCharge,
    amtWrappingCharge: formData.amtWrappingCharge,
    amtSundryCharge: formData.amtSundryCharge,
    amtPaymentTotal: formData.amtPaymentTotal,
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
    waitForConfirmFlag: formData.waitForConfirmFlag,
  };

  if (formData.paymentMethodCode) {
    requestBody.paymentMethodCode = formData.paymentMethodCode;
  }

  // Receipt fields
  FormUtil.assignOptionalString(requestBody, 'dateReceipt', formData.dateReceipt);
  if (formData.amtReceipt !== undefined) {
    requestBody.amtReceipt = formData.amtReceipt;
  }
  FormUtil.assignOptionalString(requestBody, 'receiptName', formData.receiptName);
  FormUtil.assignOptionalString(requestBody, 'honorific', formData.honorific);
  FormUtil.assignOptionalString(requestBody, 'receiptDescription', formData.receiptDescription);

  // Shipping fields
  if (formData.toOverseas) {
    FormUtil.assignOptionalString(requestBody, 'shippingCountryCode', formData.shippingCountryCode);
  }
  FormUtil.assignOptionalString(requestBody, 'shippingNamePhonetic', formData.shippingNamePhonetic);
  FormUtil.assignOptionalString(requestBody, 'shippingAddress2', formData.shippingAddress2);
  FormUtil.assignOptionalString(requestBody, 'shippingAddress3', formData.shippingAddress3);
  FormUtil.assignOptionalString(requestBody, 'shippingFax', formData.shippingFax);
  FormUtil.assignOptionalString(requestBody, 'shippingCompanyName', formData.shippingCompanyName);

  // Order fields
  FormUtil.assignOptionalString(requestBody, 'orderNamePhonetic', formData.orderNamePhonetic);
  FormUtil.assignOptionalString(requestBody, 'orderAddress2', formData.orderAddress2);
  FormUtil.assignOptionalString(requestBody, 'orderAddress3', formData.orderAddress3);
  FormUtil.assignOptionalString(requestBody, 'orderFax', formData.orderFax);
  FormUtil.assignOptionalString(requestBody, 'orderEMail', formData.orderEMail);
  FormUtil.assignOptionalString(requestBody, 'orderCompanyName', formData.orderCompanyName);

  // Delivery fields
  FormUtil.assignOptionalString(requestBody, 'transInvNo', formData.transInvNo);
  FormUtil.assignOptionalString(requestBody, 'dateDesiredDelivery', formData.dateDesiredDelivery);
  if (formData.deliveryTimeCode) {
    requestBody.deliveryTimeCode = formData.deliveryTimeCode;
  }
  // Other fields
  FormUtil.assignOptionalString(requestBody, 'orderMemo', formData.orderMemo);
  FormUtil.assignOptionalString(
    requestBody,
    'shippingTagDescription',
    formData.shippingTagDescription,
  );
  FormUtil.assignOptionalString(requestBody, 'orderOptionNo', formData.orderOptionNo);
  FormUtil.assignOptionalString(requestBody, 'waitForConfirmReason', formData.waitForConfirmReason);

  // Free text fields
  FormUtil.assignOptionalString(requestBody, 'headText10', formData.headText10);
  FormUtil.assignOptionalString(requestBody, 'headText11', formData.headText11);
  FormUtil.assignOptionalString(requestBody, 'headText12', formData.headText12);
  FormUtil.assignOptionalString(requestBody, 'headText13', formData.headText13);
  FormUtil.assignOptionalString(requestBody, 'headText14', formData.headText14);

  return requestBody;
};

/**
 * Converts order detail DTO to form data for updating an order
 */
export const convertOrderDetailToForm = (
  dto: InternalGetECOrderDetailResponseDto,
): UpdateOrderFormType => {
  const updateOrderItems: UpdateOrderItemFormType[] = dto.details.map((detail) => {
    const qtyOrder = FormUtil.parseOptionalNumber(detail.qtyOrder ?? undefined) ?? 0;

    return {
      ecIdNo: detail.ecId,
      custOrderNo: detail.custOrderNo || '',
      parentCustOrderNo: detail.parentCustOrderNo ?? null,
      qtyOrder,
      originalQtyOrder: qtyOrder,
      isNew: false,
      siteAllocateState: detail.siteAllocateState || '',
      itemNo: detail.itemNo || '',
      gtinCode: detail.gtinCode || '',
      itemName: detail.itemName || '',
      unitPrice: detail.parentCustOrderNo ? 0 : (detail.unitPrice ?? ''),
      qtySiteAllocate: detail.qtySiteAllocate ?? 0,
      salesPageURL: detail.salesPageURL || null,
    };
  });
  const delivSlipIssueMethodCode =
    dto.delivSlipIssueMethodCode != null
      ? String(dto.delivSlipIssueMethodCode).trim() || undefined
      : undefined;

  return {
    updateOrderItems,
    amtPurchaseTotal: dto.amtPurchaseTotal ?? 0,
    amtPointUsing: dto.amtPointUsing ?? 0,
    amtCouponUsing: dto.amtCouponUsing ?? 0,
    amtDiscount: dto.amtDiscount ?? 0,
    taxCost: dto.taxCost ?? 0,
    amtTotal: dto.amtTotal ?? 0,
    amtShippingCharge: dto.amtShippingCharge ?? 0,
    amtCodCharge: dto.amtCodCharge ?? 0,
    amtWrappingCharge: dto.amtWrappingCharge ?? 0,
    amtSundryCharge: dto.amtSundryCharge ?? 0,
    amtPaymentTotal: dto.amtPaymentTotal ?? 0,
    paymentMethodCode: dto.paymentMethodCode || '',
    cntPurchased: dto.cntPurchased ?? 0,
    cntSubscription: dto.cntSubscription ?? 0,
    isIssueReceipt: dto.isIssueReceipt || false,
    dateReceipt: dto.dateReceipt || undefined,
    amtReceipt: dto.amtReceipt ?? undefined,
    receiptName: dto.receiptName || undefined,
    honorific: dto.honorific || undefined,
    receiptDescription: dto.receiptDescription || undefined,
    toOverseas:
      dto.shippingCountryCode !== undefined && dto.shippingCountryCode !== null
        ? dto.shippingCountryCode !== 'JP'
        : dto.toOverseas || false,
    shippingCountryCode: dto.shippingCountryCode || undefined,
    shippingName: dto.shippingName || '',
    shippingNamePhonetic: dto.shippingNamePhonetic || undefined,
    shippingZipCode: dto.shippingZipCode || '',
    shippingPrefName: dto.shippingPrefName || '',
    shippingAddress1: dto.shippingAddress1 || '',
    shippingAddress2: dto.shippingAddress2 || undefined,
    shippingAddress3: dto.shippingAddress3 || undefined,
    shippingPhone: dto.shippingPhone || '',
    shippingFax: dto.shippingFax || undefined,
    shippingCompanyName: dto.shippingCompanyName || undefined,
    orderName: dto.orderName || '',
    orderNamePhonetic: dto.orderNamePhonetic || undefined,
    orderZipCode: dto.orderZipCode || '',
    orderPrefName: dto.orderPrefName || '',
    orderAddress1: dto.orderAddress1 || '',
    orderAddress2: dto.orderAddress2 || undefined,
    orderAddress3: dto.orderAddress3 || undefined,
    orderPhone: dto.orderPhone || '',
    orderFax: dto.orderFax || undefined,
    orderEMail: dto.orderEMail || undefined,
    orderCompanyName: dto.orderCompanyName || undefined,
    transInvNo: dto.transInvNo || undefined,
    transporterCode: dto.transporterCode != null ? String(dto.transporterCode) : '',
    dateDesiredDelivery: dto.dateDesiredDelivery || undefined,
    deliveryTimeCode: dto.deliveryTimeCode || undefined,
    delivSlipIssueMethodCode,
    orderMemo: dto.orderMemo || undefined,
    shippingTagDescription: dto.shippingTagDescription || undefined,
    orderOptionNo: dto.orderOptionNo || undefined,
    waitForConfirmFlag: dto.waitForConfirmFlag || false,
    waitForConfirmReason: dto.waitForConfirmReason || undefined,
    headText10: dto.headText10 || undefined,
    headText11: dto.headText11 || undefined,
    headText12: dto.headText12 || undefined,
    headText13: dto.headText13 || undefined,
    headText14: dto.headText14 || undefined,
  };
};
