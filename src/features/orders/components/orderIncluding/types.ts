export interface SearchOrderIncludingFormType {
  shippingName?: string;
}

export interface OrderIncludingCreateRow {
  includingGroupNo: number;
  custShopCode?: string | null;
  orderNo?: string | null;
  orderName?: string | null;
  shippingName?: string | null;
  transporterCode?: string | null;
  transporterName?: string | null;
  deliveryTimeCode?: string | null;
  dateDesiredDelivery?: string | null;
}

export interface OrderIncludingCreateGroup {
  includingGroupNo: number;
  shippingName?: string | null;
  transporterName?: string | null;
  deliveryTimeCode?: string | null;
  dateDesiredDelivery?: string | null;
  orders: OrderIncludingCreateRow[];
}

export interface OrderIncludingCreateSelection {
  includingGroupNo: number;
  custShopCode: string;
  orderNos: string[];
}
