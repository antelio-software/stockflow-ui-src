export interface InternalCreateDeliveryItemDto {
  ecItemNo: string;
  qtyOrder: number;
  unitPrice?: number | null;
}

export interface InternalCreateDeliveryRequestDto {
  dateOrder: string;
  custShopCode: string;
  ecOrderItems: InternalCreateDeliveryItemDto[];
  ecCustomerCode: string;
  shippingName: string;
  shippingNamePhonetic?: string;
  shippingZipCode: string;
  shippingPrefName: string;
  shippingAddress1: string;
  shippingAddress2?: string;
  shippingAddress3?: string;
  shippingPhone: string;
  shippingEMail?: string;
  transporterCode: string;
  dateDesiredDelivery?: string;
  deliveryTimeCode?: string;
  delivSlipIssueMethodCode: string;
  paymentMethodCode?: string;
  shippingTagDescription?: string;
  orderOptionNo?: string;
}
