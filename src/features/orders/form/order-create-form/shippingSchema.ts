import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalStringSchema, requiredMessage } from '../helpers';

/**
 * Shipping information schema
 * Fields: toOverseas, shippingCountryCode, transporterCode, dateDesiredDelivery,
 *         deliveryTimeCode, orderMemo, shippingTagDescription, orderOptionNo
 */
export const shippingSchema = (
  t: TFunction,
  transporterCodes: string[],
  delivSlipIssueMethodCodes: string[],
) => {
  return yup.object({
    toOverseas: yup.boolean().required(),
    shippingCountryCode: optionalStringSchema().max(
      20,
      t('order.create:form.customerSection.shippingCountryCode.validation.maxLength'),
    ),
    transporterCode: yup
      .string()
      .transform((value) => (value === '' ? undefined : value))
      .required(
        requiredMessage(
          t,
          'order.create:form.shippingSection.deliveryInfo.transporterCode.validation.required',
        ),
      )
      .oneOf(
        transporterCodes,
        t('order.create:form.shippingSection.deliveryInfo.transporterCode.validation.invalid'),
      ),
    dateDesiredDelivery: optionalStringSchema(),
    deliveryTimeCode: yup.string().optional(),
    delivSlipIssueMethodCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.create:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode.validation.required',
        ),
      )
      .oneOf(
        delivSlipIssueMethodCodes,
        t(
          'order.create:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode.validation.invalid',
        ),
      ),
    orderMemo: optionalStringSchema().max(
      700,
      t('order.create:form.shippingSection.specialNotes.orderMemo.validation.maxLength'),
    ),
    shippingTagDescription: optionalStringSchema().max(
      200,
      t(
        'order.create:form.shippingSection.specialNotes.shippingTagDescription.validation.maxLength',
      ),
    ),
    orderOptionNo: optionalStringSchema().max(
      6,
      t('order.create:form.shippingSection.specialNotes.orderOptionNo.validation.maxLength'),
    ),
  });
};
