import type { TFunction } from 'i18next';

// Export all schema modules
export * from '../helpers';
export * from './updateItemsSchema';
export * from './updatePaymentSchema';
export * from './updateReceiptSchema';
export * from './updateCustomerSchema';
export * from './updateShippingSchema';
export * from './updateWaitSchema';
export * from './updateFreeSchema';

import { updateCustomerSchema } from './updateCustomerSchema';
import { updateFreeSchema } from './updateFreeSchema';
// Import individual schemas
import { updateItemsSchema } from './updateItemsSchema';
import { updatePaymentSchema } from './updatePaymentSchema';
import { updateReceiptSchema } from './updateReceiptSchema';
import { updateShippingSchema } from './updateShippingSchema';
import { updateWaitSchema } from './updateWaitSchema';

/**
 * Complete order update schema combining all section schemas
 */
export const updateOrderSchema = (t: TFunction, delivSlipIssueMethodCodes: string[]) => {
  return updateItemsSchema(t)
    .concat(updatePaymentSchema(t))
    .concat(updateReceiptSchema(t))
    .concat(updateCustomerSchema(t))
    .concat(updateShippingSchema(t, delivSlipIssueMethodCodes))
    .concat(updateWaitSchema(t))
    .concat(updateFreeSchema(t));
};

/**
 * Individual item type for order items array
 * Note: Using | '' for number fields to allow empty string state in forms
 */
export interface UpdateOrderItemFormType {
  ecIdNo: string;
  custOrderNo: string;
  parentCustOrderNo?: string | null;
  qtyOrder: number;
  originalQtyOrder: number;
  isNew: boolean;
  siteAllocateState: string;
  itemNo: string;
  gtinCode: string;
  itemName: string;
  unitPrice: number | '';
  qtySiteAllocate: number;
  salesPageURL?: string | null;
}

/**
 * Complete order form type
 * Note: Manually defined to preserve empty string unions for number fields
 * which are needed for form state management
 */
export interface UpdateOrderFormType {
  updateOrderItems: UpdateOrderItemFormType[];
  amtPurchaseTotal: number;
  amtPointUsing: number;
  amtCouponUsing: number;
  amtDiscount: number;
  taxCost: number;
  amtTotal: number;
  amtShippingCharge: number;
  amtCodCharge: number;
  amtWrappingCharge: number;
  amtSundryCharge: number;
  amtPaymentTotal: number;
  paymentMethodCode: string;
  cntPurchased: number;
  cntSubscription: number;

  isIssueReceipt: boolean;
  dateReceipt?: string;
  amtReceipt?: number;
  receiptName?: string;
  honorific?: string;
  receiptDescription?: string;
  //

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
  transInvNo?: string;
  transporterCode: string;
  dateDesiredDelivery?: string;
  deliveryTimeCode?: string;
  delivSlipIssueMethodCode?: string;
  orderMemo?: string;
  shippingTagDescription?: string;
  orderOptionNo?: string;

  waitForConfirmFlag: boolean;
  waitForConfirmReason?: string;
  headText10?: string;
  headText11?: string;
  headText12?: string;
  headText13?: string;
  headText14?: string;
}

export const defaultUpdateOrderFormValues: UpdateOrderFormType = {
  updateOrderItems: [],
  amtPurchaseTotal: 0,
  amtPointUsing: 0,
  amtCouponUsing: 0,
  amtDiscount: 0,
  taxCost: 0,
  amtTotal: 0,
  amtShippingCharge: 0,
  amtCodCharge: 0,
  amtWrappingCharge: 0,
  amtSundryCharge: 0,
  amtPaymentTotal: 0,
  paymentMethodCode: '',
  cntPurchased: 0,
  cntSubscription: 0,
  isIssueReceipt: false,
  toOverseas: false,
  shippingName: '',
  shippingZipCode: '',
  shippingPrefName: '',
  shippingAddress1: '',
  shippingPhone: '',
  orderName: '',
  orderZipCode: '',
  orderPrefName: '',
  orderAddress1: '',
  orderPhone: '',
  transporterCode: '',
  waitForConfirmFlag: false,
};
