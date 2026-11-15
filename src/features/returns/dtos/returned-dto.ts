export interface InternalReturnedItemDto {
  itemNo: string;
  itemName?: string | null;
  qtyOrder?: number | null;
  salesPageURL?: string | null;
}

export interface InternalReturnedDto {
  custShopCode: string;
  returnNo: string;
  orderNo: string;
  ecOrderStateCode: string;
  dateOrder: string;
  dateReturn: string;
  items: InternalReturnedItemDto[];
  cashOnDeliveryTransInvNo?: string | null;
  orderName?: string | null;
  orderZipCode?: string | null;
  orderPrefName?: string | null;
  orderAddress1?: string | null;
  orderAddress2?: string | null;
  orderAddress3?: string | null;
  orderAddress4?: string | null;
  returnReason?: string | null;
  transPaymentMethodCode?: string | null;
  cashOnDeliveryCharge?: number | null;
}

export interface InternalGetReturnedResponseDto {
  returnedList: InternalReturnedDto[];
  totalCount: number;
}

export interface InternalGetReturnedRequestDto {
  returnNo?: string;
  orderNo?: string;
  cashOnDeliveryTransInvNo?: string;
  returnReason?: string;
  dateReturnFrom?: string;
  dateReturnTo?: string;
  offset?: number;
  limit?: number;
}

export interface InternalCsvExportReturnsRequestDto {
  returnNo?: string;
  orderNo?: string;
  cashOnDeliveryTransInvNo?: string;
  returnReason?: string;
  dateReturnFrom?: string;
  dateReturnTo?: string;
}
