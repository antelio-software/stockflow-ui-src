import type { INVOICE_STATUS_CODE } from '../../../shared/constants/const';

export type InvoiceStatus = 'scheduled' | 'confirmed' | 'cancelled';

export type InvoiceStatusCode = (typeof INVOICE_STATUS_CODE)[keyof typeof INVOICE_STATUS_CODE];

export type FeeType =
  | 'operation-fee-toc'
  | 'operation-fee-tob'
  | 'storage-fee'
  | 'inbound-fee'
  | 'option-fee'
  | 'return-fee'
  | 'other-fee';

export interface InternalGetInvoiceListRequestDto {
  offset?: number;
  limit?: number;
}

/**
 * API response type (raw)
 */
export interface InvoiceListItemApiDto {
  invYearMonth: string;
  invNo?: string | null;
  amtInvTotal: number;
  amtSubTotal?: number | null;
  amtDiscountSubTotal?: number | null;
  taxCostInv?: number | null;
  amtNonTaxSubTotal?: number | null;
  dateIssue?: string | null;
  dateInvDue?: string | null;
  invStateCode: InvoiceStatusCode;
}

/**
 * Internal DTO (converted from API response)
 * API returns an array, so we return InvoiceListItemDto[] directly
 */
export type InternalGetInvoiceListResponseDto = InvoiceListItemDto[];

export interface InvoiceListItemDto {
  invoiceMonth: string;
  invoiceNumber?: string | null;
  totalInvoiceAmount: number;
  subtotalBeforeDiscountTaxable?: number | null;
  discountSubtotalTaxable?: number | null;
  consumptionTax?: number | null;
  subtotalNonTaxable?: number | null;
  issueDate?: string | null;
  paymentDueDate?: string | null;
  statusCode: InvoiceStatusCode;
}

export interface InternalGetInvoiceDetailRequestDto {
  yearMonth: string;
}

/**
 * API response type for invoice detail (raw)
 */
export interface InvoiceDetailApiDto {
  invYearMonth: string;
  invStateCode: InvoiceStatusCode;
  invCategories: InvoiceCategoryApiDto[];
}

export interface InvoiceCategoryApiDto {
  invCategoryNo: string;
  invCategoryName: string;
  invItems: InvoiceItemApiDto[];
}

export interface InvoiceItemApiDto {
  invItemName: string;
  qty: number;
  amtInvCharge: number;
}

export interface InternalGetInvoiceDetailResponseDto {
  invoiceMonth: string;
  invoiceNumber?: string | null;
  statusCode: InvoiceStatusCode;
  confirmedAt?: string | null;
  fees: InvoiceFeeDto[];
}

export interface InvoiceFeeDto {
  feeType: FeeType;
  amount: number;
  itemCount?: number | null;
  breakdown?: InvoiceFeeBreakdownDto | null;
  taxBreakdown?: InvoiceTaxBreakdownDto | null;
}

export interface InvoiceFeeBreakdownDto {
  shippingFee?: number | null;
  additionalFee?: number | null;
  bundlingFee?: number | null;
  itemCountDiscount?: number | null;
  /**
   * Delivery Fee (toB)
   */
  deliveryFee?: number | null;
  /**
   * Operation Fee (toB)
   */
  operationFee?: number | null;
}

export interface InvoiceTaxBreakdownDto {
  taxable?: number | null;
  nonTaxable?: number | null;
  exempt?: number | null;
}

export interface InternalGetFeeDetailRequestDto {
  yearMonth: string;
  feeType: FeeType;
  offset: number;
  limit: number;
}

export interface InternalGetFeeDetailResponseDto {
  feeType: FeeType;
  items: FeeDetailItemDto[];
  totalCount: number;
  totalQuantity?: number | null;
}

export type FeeDetailItemDto =
  | OperationFeeDetailItemDto
  | InboundFeeDetailItemDto
  | StorageFeeDetailItemDto
  | OptionFeeDetailItemDto
  | ReturnFeeDetailItemDto
  | OtherFeeDetailItemDto;

export interface OperationFeeDetailItemDto {
  date: string;
  shipmentNumber: string;
  deliveryMethod: string;
  size: string | null;
  quantity: number;
  bundledQuantity: number;
  billingUnitPrice: number;
  additionalFee: number;
  bundledFee: number;
  totalBillingAmount: number;
}

export interface InboundFeeDetailItemDto {
  date: string;
  productCode: string;
  costItems: string[];
  quantity: number;
  totalBillingAmount: number;
}

export interface StorageFeeDetailItemDto {
  date: string;
  storageStockCount: number;
  inventoryCount: number;
  storageQuantityFlyer: number;
  storageQuantityMaterial: number;
  billingAmountProduct: number;
  billingAmountFlyer: number;
  billingAmountMaterial: number;
  totalBillingAmount: number;
}

export interface OptionFeeDetailItemDto {
  date: string;
  productCode: string;
  optionName: string;
  quantity: number;
  totalBillingAmount: number;
}

export interface ReturnFeeDetailItemDto {
  date: string;
  returnNumber: string;
  productCode: string;
  quantity: number;
  totalBillingAmount: number;
}

export interface OtherFeeDetailItemDto {
  date: string;
  costItemName: string;
  quantity: number;
  totalBillingAmount: number;
}

/**
 * Operation Fee API response (raw)
 */
export interface OperationFeeApiDto {
  invYearMonth: string;
  feeList: OperationFeeItemApiDto[];
  totalCount: number;
  qtyOrderTotal: number;
}

export interface OperationFeeItemApiDto {
  dateShip: string;
  shipID: string;
  transporterName: string;
  cartonSize: string[];
  qtyOrder: number;
  qtyInclude: number;
  amtDelivFee: number;
  amtOperationFee: number;
  amtIncludeFee: number;
  amtCharge: number;
}

/**
 * Operation Fee B2B API response (raw) - does not include amtIncludeFee
 */
export interface OperationFeeB2BApiDto {
  invYearMonth: string;
  feeList: OperationFeeB2BItemApiDto[];
  totalCount: number;
  qtyOrderTotal: number;
}

export interface OperationFeeB2BItemApiDto {
  dateShip: string;
  shipID: string;
  transporterName: string;
  cartonSize: string[];
  qtyOrder: number;
  qtyInclude: number;
  amtDelivFee: number;
  amtOperationFee: number;
  amtCharge: number;
}

/**
 * Internal DTO for Operation Fee Detail
 */
export interface OperationFeeDetailDto {
  yearMonth: string;
  items: OperationFeeDetailItemDto[];
  totalCount: number;
  totalQuantity: number;
}

/**
 * Internal DTO for Operation Fee B2B Detail (uses API field names directly)
 */
export interface OperationFeeB2BDetailDto {
  yearMonth: string;
  items: OperationFeeB2BItemApiDto[];
  totalCount: number;
  totalQuantity: number;
}

/**
 * Internal DTO for Operation Fee B2C Detail (uses API field names directly)
 */
export interface OperationFeeB2CDetailDto {
  yearMonth: string;
  items: OperationFeeItemApiDto[];
  totalCount: number;
  totalQuantity: number;
}

export interface OperationFeeDetailItemDto {
  date: string;
  shipmentNumber: string;
  deliveryMethod: string;
  size: string | null;
  quantity: number;
  bundledQuantity: number;
  billingUnitPrice: number;
  additionalFee: number;
  bundledFee: number;
  deliveryFee: number;
  operationFee: number;
  totalBillingAmount: number;
}

/**
 * Storage Fee API response (raw)
 */
export interface StorageFeeApiDto {
  invYearMonth: string;
  firstOfMonthStock: {
    qtyStock: number | null;
    storageStockCount: number | null;
  } | null;
  feeList: StorageFeeItemApiDto[];
  totalCount: number;
  qtyOrderTotal: number;
}

export interface StorageFeeItemApiDto {
  dateStock: string;
  storageStockCount: number;
  qtyStock: number;
  qtyFlyer: number;
  qtyMaterialBig: number;
  amtItemCharge: number;
  amtFlyerCharge: number;
  amtMaterialCharge: number;
  amtStorage: number;
}

/**
 * Internal DTO for Storage Fee Detail (uses API field names directly)
 */
export interface StorageFeeDetailDto {
  yearMonth: string;
  firstOfMonthStock: {
    qtyStock: number | null;
    storageStockCount: number | null;
  } | null;
  items: StorageFeeItemApiDto[];
  totalCount: number;
  totalQuantity: number;
}

/**
 * Inbound Fee API response (raw)
 */
export interface InboundFeeApiDto {
  invYearMonth: string;
  feeList: InboundFeeItemApiDto[];
  totalCount: number;
}

export interface InboundFeeItemApiDto {
  dateDelivFinish: string;
  itemNo: string;
  quantityInspectionFee: number;
  mixedSortingFee: number;
  barcodeAttachmentFee: number;
  putInBagFee: number;
  flyerPrintingFee: number;
  bubbleWrapFee: number;
  doubleBubbleWrapFee: number;
  bToBReturnFee: number;
  specialIncidentalWorkFee: number;
  checkExpirationDateFee: number;
  registerItemSizeFee: number;
  qtyPO: number;
  amtInboundFee: number;
}

/**
 * Internal DTO for Inbound Fee Detail (uses API field names directly)
 */
export interface InboundFeeDetailDto {
  yearMonth: string;
  items: InboundFeeItemApiDto[];
  totalCount: number;
}

/**
 * Option Fee API response (raw)
 */
export interface OptionFeeApiDto {
  invYearMonth: string;
  feeList: OptionFeeItemApiDto[];
  totalCount: number;
}

export interface OptionFeeItemApiDto {
  dateCredit: string;
  target: string;
  totalDimensions: string | null;
  optionCommonName: string;
  qty: number;
  unitPrice: number;
  amtOptionFee: number;
}

/**
 * Internal DTO for Option Fee Detail (uses API field names directly)
 */
export interface OptionFeeDetailDto {
  yearMonth: string;
  items: OptionFeeItemApiDto[];
  totalCount: number;
}

/**
 * Return Fee API response (raw)
 */
export interface ReturnFeeApiDto {
  invYearMonth: string;
  feeList: ReturnFeeItemApiDto[];
  totalCount: number;
}

export interface ReturnFeeItemApiDto {
  dateReturn: string;
  returnNo: string;
  shippingName: string | null;
  returnReason: string;
  transPaymentMethodName: string;
  cashOnDeliveryTransInvNo: string | null;
  cashOnDeliveryCharge: number;
  returnCartonCount: number;
  hundlingCharge: number;
  amtReturnFee: number;
}

/**
 * Internal DTO for Return Fee Detail (uses API field names directly)
 */
export interface ReturnFeeDetailDto {
  yearMonth: string;
  items: ReturnFeeItemApiDto[];
  totalCount: number;
}

/**
 * Other Fee API response (raw)
 */
export interface OtherFeeApiDto {
  invYearMonth: string;
  feeList: OtherFeeItemApiDto[];
  totalCount: number;
}

export interface OtherFeeItemApiDto {
  dateCredit: string;
  paymentCategoryName: string;
  paymentDtlCategoryName: string;
  otherFeeName: string;
  taxCategoryName: string;
  amtOtherFee: number;
}

/**
 * Internal DTO for Other Fee Detail (uses API field names directly)
 */
export interface OtherFeeDetailDto {
  yearMonth: string;
  items: OtherFeeItemApiDto[];
  totalCount: number;
}

/**
 * COD (Cash on Delivery) API response (raw)
 */
export interface CodListItemApiDto {
  codYearMonth: string;
  dateIssue: string | null;
  dateCodSche: string | null;
  amtCodTotal: number | null;
  amtCodCharge: number | null;
  amtHundlingChargeCod: number | null;
  amtHundlingChargeBusiness: number | null;
  codState: string | null;
}

/**
 * Internal DTO for COD List Item
 */
export interface CodListItemDto {
  codYearMonth: string;
  issueDate: string | null;
  scheduledPaymentDate: string | null;
  totalPaymentAmount: number | null;
  codAmount: number | null;
  codFee: number | null;
  administrativeFee: number | null;
  status: string | null;
}

/**
 * COD Detail API response (raw)
 */
export interface CodDetailApiDto {
  codYearMonth: string;
  details: CodDetailItemApiDto[];
  totalCount: number;
}

export interface CodDetailItemApiDto {
  dateShip: string;
  custShopCode: string;
  custShopName: string;
  ecSiteCode: string;
  ecSiteName: string;
  orderNo: string;
  transInvNo: string;
  cashOnDeliveryCharge: number;
  amtHundlingCharge: number;
  transporterName: string;
}

/**
 * Internal DTO for COD Detail (uses API field names directly)
 */
export interface CodDetailDto {
  codYearMonth: string;
  items: CodDetailItemApiDto[];
  totalCount: number;
}
