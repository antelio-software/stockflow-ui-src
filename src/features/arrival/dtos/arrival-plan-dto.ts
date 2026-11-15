export interface ItemPOPlanDto {
  poStateCode: string;
  itemPONo: string;
  dateDelivPromise: string;
  arrivalTransInvNo?: string | null;
  dateExpiration?: string | null;
  dateShippingDeadline?: string | null;
  lotNo: string;
  salesPageURL: string;
  itemNo: string;
  gtinCode: string;
  itemName: string;
  caseShippingFlag?: boolean | string | null;
  qtyPOOrigin: number;
  packingID?: string | null;
  /** API may return either whTaskName array or direct enable flags */
  whTaskName?: string[];
  enableMixedSorting?: boolean;
  enableBarcodeAttachment?: boolean;
  enableQuantityInspection?: boolean;
  enableBubbleWrap?: boolean;
  enableDoubleBubbleWrap?: boolean;
  enablePutInBag?: boolean;
  enableFlyerPrinting?: boolean;
  enableAdvancePayment?: boolean;
  enableBtoBReturn?: boolean;
  enableSpecialIncidentalWork?: boolean;
  enableCheckExpirationDate?: boolean;
  enableRegisterItemSize?: boolean;
  siteCode?: string;
  siteName: string;
  arrivalTransporterTypeName: string;
  updateDateTime: string;
}

/** Unified GET /item-po/inbound response item (viewStateCode 30 or 50); has plan fields + dateDelivFinish, qtyPO for history; API may return null for lotNo, packingID */
export interface ItemPOInboundDto extends Omit<ItemPOPlanDto, 'lotNo' | 'packingID'> {
  dateDelivFinish?: string;
  qtyPO?: number;
  lotNo?: string | null;
  packingID?: string | null;
}

export interface InternalGetArrivalPlansResponseDto {
  itemPOPlans: ItemPOPlanDto[];
  totalCount: number;
}

export interface InternalCsvExportArrivalPlansRequestDto {
  itemPONo?: string;
  dateDelivPromiseFrom?: string;
  dateDelivPromiseTo?: string;
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  packingID?: string;
  exportFormatId: string;
}
