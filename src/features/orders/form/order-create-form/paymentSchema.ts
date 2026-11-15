import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalNumberSchema, requiredMessage } from '../helpers';

/**
 * Payment information schema
 * Fields: amtPointUsing, amtDiscount, amtShippingCharge, amtCodCharge, paymentMethodCode
 */
export const paymentSchema = (t: TFunction) => {
  return yup.object({
    amtPointUsing: optionalNumberSchema().min(
      0,
      t('order.create:form.orderItemsSection.amtPointUsing.validation.min'),
    ),
    amtDiscount: optionalNumberSchema().min(
      0,
      t('order.create:form.orderItemsSection.amtDiscount.validation.min'),
    ),
    amtShippingCharge: optionalNumberSchema().min(
      0,
      t('order.create:form.orderItemsSection.amtShippingCharge.validation.min'),
    ),
    amtCodCharge: optionalNumberSchema().min(
      0,
      t('order.create:form.orderItemsSection.amtCodCharge.validation.min'),
    ),
    paymentMethodCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.create:form.orderItemsSection.paymentMethodCode.validation.required',
        ),
      )
      .max(4, t('order.create:form.orderItemsSection.paymentMethodCode.validation.maxLength')),
  });
};
