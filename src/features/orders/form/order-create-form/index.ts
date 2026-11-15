import type { TFunction } from 'i18next';
import type {
  ECOrderTransporterCodeValue,
  OrderStateCodeForSearch,
  OrderTransporterCodeValue,
} from '../../../../shared/constants/const';

// Export all schema modules
export * from '../helpers';
export * from './basicInfoSchema';
export * from './itemsSchema';
export * from './paymentSchema';
export * from './receiptSchema';
export * from './customerSchema';
export * from './shippingSchema';

// Import individual schemas
import { basicInfoSchema } from './basicInfoSchema';
import { customerSchema } from './customerSchema';
import { itemsSchema } from './itemsSchema';
import { paymentSchema } from './paymentSchema';
import { receiptSchema } from './receiptSchema';
import { shippingSchema } from './shippingSchema';

/**
 * Complete order creation schema combining all section schemas
 */
export const createOrderSchema = (
  t: TFunction,
  transporterCodes: string[],
  delivSlipIssueMethodCodes: string[],
) => {
  return basicInfoSchema(t)
    .concat(itemsSchema(t))
    .concat(paymentSchema(t))
    .concat(receiptSchema(t))
    .concat(customerSchema(t))
    .concat(shippingSchema(t, transporterCodes, delivSlipIssueMethodCodes));
};

/**
 * Individual item type for order items array
 * Note: Using | '' for number fields to allow empty string state in forms
 */
export interface CreateOrderItemFormType {
  ecItemNo: string;
  itemName?: string;
  qtyOrder: number | '';
  unitPrice?: number | '';
}

/**
 * Complete order form type
 * Note: Manually defined to preserve empty string unions for number fields
 * which are needed for form state management
 */
export interface CreateOrderFormType {
  dateOrder?: string;
  orderNo: string;
  custShopCode: string;
  ecOrderItems: CreateOrderItemFormType[];
  amtPointUsing?: number | '';
  amtDiscount?: number | '';
  amtShippingCharge?: number | '';
  amtCodCharge?: number | '';
  paymentMethodCode: string;
  isIssueReceipt: boolean;
  receiptIssueDate?: string;
  receiptAmount?: number | '';
  receiptAddress?: string;
  receiptTitle?: string;
  receiptNote?: string;
  toOverseas: boolean;
  shippingCountryCode?: string;
  shippingName: string;
  shippingNamePhonetic?: string;
  shippingZipCode: string;
  shippingPrefName: string;
  shippingAddress1: string;
  shippingAddress2?: string;
  shippingAddress3?: string;
  shippingPhone: string;
  shippingFax?: string;
  shippingCompanyName?: string;
  orderName: string;
  orderNamePhonetic?: string;
  orderZipCode: string;
  orderPrefName: string;
  orderAddress1: string;
  orderAddress2?: string;
  orderAddress3?: string;
  orderPhone: string;
  orderFax?: string;
  orderEMail?: string;
  orderCompanyName?: string;
  transporterCode: ECOrderTransporterCodeValue | '';
  dateDesiredDelivery?: string;
  deliveryTimeCode?: string;
  delivSlipIssueMethodCode?: string;
  orderMemo?: string;
  shippingTagDescription?: string;
  orderOptionNo?: string;
}

export const defaultCreateOrderFormValues: CreateOrderFormType = {
  dateOrder: '',
  orderNo: '',
  custShopCode: '',
  ecOrderItems: [{ ecItemNo: '', itemName: '', qtyOrder: 1, unitPrice: '' }],
  amtPointUsing: '',
  amtDiscount: '',
  amtShippingCharge: '',
  amtCodCharge: '',
  paymentMethodCode: '',
  isIssueReceipt: false,
  toOverseas: false,
  shippingCountryCode: 'JP',
  shippingName: '',
  shippingNamePhonetic: '',
  shippingZipCode: '',
  shippingPrefName: '',
  shippingAddress1: '',
  shippingAddress2: '',
  shippingAddress3: '',
  shippingPhone: '',
  shippingFax: '',
  shippingCompanyName: '',
  orderName: '',
  orderNamePhonetic: '',
  orderZipCode: '',
  orderPrefName: '',
  orderAddress1: '',
  orderAddress2: '',
  orderAddress3: '',
  orderPhone: '',
  orderFax: '',
  orderEMail: '',
  orderCompanyName: '',
  transporterCode: '',
  dateDesiredDelivery: '',
  delivSlipIssueMethodCode: undefined,
  orderMemo: '',
  shippingTagDescription: '',
  orderOptionNo: '',
};

/**
 * Search condition form type for order list filtering
 */
export interface SearchOrdersConditionFormType {
  orderNo?: string;
  orderStateCode?: OrderStateCodeForSearch;
  custShopCode?: string;
  mallOrderNo?: string;
  shippingName?: string;
  itemNo?: string;
  gtinCode?: string;
  paymentMethodCode?: string;
  transporterCode?: OrderTransporterCodeValue;
  dateOrderFrom?: string;
  dateOrderTo?: string;
  isOrderError?: boolean;
  limit?: number;
  offset?: number;
}
