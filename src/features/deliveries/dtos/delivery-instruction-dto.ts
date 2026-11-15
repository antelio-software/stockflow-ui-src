export type DeliveryInstructionStatus = string;

export interface InternalGetDeliveryInstructionsRequestDto {
  orderNo?: string;
  custShopCode?: string;
  deliveryStatus?: DeliveryInstructionStatus;
  shippingName?: string;
  itemNo?: string;
  gtinCode?: string;
  transporterCode?: string;
  dateShipFrom?: string;
  dateShipTo?: string;
  isOrderError?: boolean;
  deliveryPlanDateFrom?: string;
  deliveryPlanDateTo?: string;
  limit: number;
  offset: number;
}

export interface InternalDeliveryInstructionRowDto {
  deliveryStatus: DeliveryInstructionStatus;
  dateOrder?: string | null;
  dateUpdateForShipping?: string | null;
  orderNo: string;
  dateScheShip?: string | null;
  shipId?: string | null;
  shippingName?: string | null;
  shippingZipCode?: string | null;
  shippingPrefName?: string | null;
  shippingAddress1?: string | null;
  shippingAddress2?: string | null;
  shippingAddress3?: string | null;
  dateDesiredDelivery?: string | null;
  qtyTotal?: number | null;
  siteName?: string | null;
  transporterCode?: string | null;
  transporterName?: string | null;
  isAddressError?: boolean;
  waitForConfirmReason?: string | null;
  waitForConfirmFlag?: boolean | null;
  custOrderStateCode?: string | null;
  custShopCode: string;
  setItems: {
    itemNo: string;
    itemName?: string | null;
    itemTypeCode?: string;
  }[];
}

export interface InternalGetDeliveryInstructionsResponseDto {
  deliveries: InternalDeliveryInstructionRowDto[];
  totalCount: number;
}

export interface InternalCsvExportDeliveryInstructionsRequestDto
  extends Omit<InternalGetDeliveryInstructionsRequestDto, 'limit' | 'offset'> {
  exportFormatId: string;
}
