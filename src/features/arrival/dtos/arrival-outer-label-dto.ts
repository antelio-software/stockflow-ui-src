export type InternalPOLabelBoxDto = {
  boxNo: number;
  qtyPOOrigin: number;
};

export type InternalGetPdfPOLabelSingleRequestDto = {
  itemPONo: string;
  dateDelivPromise?: string | null;
  itemNo: string;
  gtinCode?: string | null;
  packingID?: string | null;
  enableMixedSorting: boolean;
  enableBarcodeAttachment: boolean;
  enableQuantityInspection: boolean;
  enableBubbleWrap: boolean;
  enableDoubleBubbleWrap: boolean;
  enablePutInBag: boolean;
  enableFlyerPrinting: boolean;
  enableAdvancePayment: boolean;
  enableBtoBReturn: boolean;
  enableSpecialIncidentalWork: boolean;
  enableCheckExpirationDate: boolean;
  enableRegisterItemSize: boolean;
  siteCode?: string | null;
  supplierCode?: string | null;
  boxes?: InternalPOLabelBoxDto[] | null;
};

export type InternalPOLabelItemPODto = {
  itemPONo: string;
  dateDelivPromise?: string | null;
  itemNo: string;
  gtinCode?: string | null;
  qtyPOOrigin?: number | null;
  packingID?: string | null;
  enableMixedSorting: boolean;
  enableBarcodeAttachment: boolean;
  enableQuantityInspection: boolean;
  enableBubbleWrap: boolean;
  enableDoubleBubbleWrap: boolean;
  enablePutInBag: boolean;
  enableFlyerPrinting: boolean;
  enableAdvancePayment: boolean;
  enableBtoBReturn: boolean;
  enableSpecialIncidentalWork: boolean;
  enableCheckExpirationDate: boolean;
  enableRegisterItemSize: boolean;
  siteCode?: string | null;
  supplierCode?: string | null;
};

export type InternalGetPdfPOLabelMultiRequestDto = {
  items: InternalPOLabelItemPODto[];
};

export type InternalCancelPOLabelRequestDto = {
  itemPONos: string[];
};

export type InternalCancelPOLabelErrorResponse = {
  message: string;
  errorId: string;
  errors?: unknown;
};

export type InternalCancelPOLabelResponseDto = {
  itemPONo: string;
  canceled: boolean;
  error?: InternalCancelPOLabelErrorResponse;
};
