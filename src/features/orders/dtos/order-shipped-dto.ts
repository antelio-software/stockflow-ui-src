export interface InternalGetShippedRequestDto {
  shipId?: string;
  transInvNo?: string;
  orderNo?: string;
  custShopCode?: string;
  mallOrderNo?: string;
  paymentMethodCode?: string;
  shippingName?: string;
  transporterCode?: string;
  itemNo?: string;
  gtinCode?: string;
  dateShipFrom?: string;
  dateShipTo?: string;
  limit: number;
  offset: number;
}

export interface InternalShippedOrderRowDto {
  deliveryStatus: string;
  dateOrder?: string | null;
  dateShip?: string | null;
  shipId?: string | null;
  transInvNo?: string | null;
  orderNo: string;
  mallOrderNo?: string | null;
  custShopName?: string | null;
  ecSiteCode?: string | null;
  ecSiteName?: string | null;
  shippingName?: string | null;
  shippingZipCode?: string | null;
  shippingPrefName?: string | null;
  shippingAddress1?: string | null;
  shippingAddress2?: string | null;
  shippingAddress3?: string | null;
  bundleNo?: string | null;
  salesPageURL?: string | null;
  setItems?:
    | {
        itemNo: string;
        itemName?: string | null;
        itemTypeCode?: string | null;
        salesPageURL?: string | null;
      }[]
    | null;
  qtyTotal?: number | null;
  amtPaymentTotal?: number | null;
  siteName?: string | null;
  custShopCode: string;
  transporterCode?: string | null;
  transporterName?: string | null;
  waitForConfirmFlag?: boolean | null;
  waitForConfirmReason?: string | null;
  custOrderStateCode?: string | null;
}

export interface InternalGetShippedResponseDto {
  deliveries: InternalShippedOrderRowDto[];
  totalCount: number;
}

/**
 * Query params for GET /shipped/csv/export (exportFormatId is required).
 */
export interface InternalCsvExportShippedRequestDto {
  exportFormatId: string;
  shipId?: string;
  transInvNo?: string;
  orderNo?: string;
  custShopCode?: string;
  mallOrderNo?: string;
  paymentMethodCode?: string;
  shippingName?: string;
  transporterCode?: string;
  itemNo?: string;
  gtinCode?: string;
  dateShipFrom?: string;
  dateShipTo?: string;
}
