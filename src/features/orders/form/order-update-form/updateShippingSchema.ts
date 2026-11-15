import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalStringSchema, requiredMessage } from '../helpers';

/**
 * Shipping information schema for order update
 * Fields: transInvNo, transporterCode, dateDesiredDelivery,
 *         deliveryTimeCode, orderMemo, shippingTagDescription, orderOptionNo
 */
export const updateShippingSchema = (t: TFunction, delivSlipIssueMethodCodes: string[]) => {
  return yup.object({
    transInvNo: optionalStringSchema(),
    transporterCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.update:form.shippingSection.deliveryInfo.transporterCode.validation.required',
        ),
      ),
    dateDesiredDelivery: optionalStringSchema(),
    deliveryTimeCode: yup.string().optional(),
    delivSlipIssueMethodCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.update:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode.validation.required',
        ),
      )
      .oneOf(
        delivSlipIssueMethodCodes,
        t(
          'order.update:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode.validation.invalid',
        ),
      ),
    orderMemo: optionalStringSchema(),
    shippingTagDescription: optionalStringSchema(),
    orderOptionNo: optionalStringSchema(),
  });
};
