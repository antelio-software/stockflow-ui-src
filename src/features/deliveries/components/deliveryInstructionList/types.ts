import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import type { DeliveryInstructionStatus } from '../../dtos/delivery-instruction-dto';

export interface SearchDeliveryInstructionFormType {
  orderNo?: string;
  custShopCode?: string;
  deliveryStatus?: DeliveryInstructionStatus;
  shippingName?: string;
  itemNo?: string;
  gtinCode?: string;
  transporterCode?: string;
  dateShipFrom?: string;
  dateShipTo?: string;
  deliveryPlanDateFrom?: string;
  deliveryPlanDateTo?: string;
  isOrderError?: boolean;
  limit?: number;
  offset?: number;
}

export interface DeliveryInstructionSelection {
  orderNo: string;
  custShopCode: string;
}

export const DEFAULT_DELIVERY_SEARCH_CONDITION: SearchDeliveryInstructionFormType = {
  limit: DEFAULT_LIMIT,
  offset: DEFAULT_OFFSET,
};
