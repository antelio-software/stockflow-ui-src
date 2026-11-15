import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import { DateUtil } from '../../../../utils/dateUtil';

export interface SearchShippedOrdersFormType {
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
  limit?: number;
  offset?: number;
}

export interface ShippedOrderSelection {
  orderNo?: string;
  shipId?: string;
}

export const DEFAULT_SHIPPED_SEARCH_CONDITION: SearchShippedOrdersFormType = {
  dateShipFrom: DateUtil.formatDateToYYYYMMDD(new Date()),
  limit: DEFAULT_LIMIT,
  offset: DEFAULT_OFFSET,
};
