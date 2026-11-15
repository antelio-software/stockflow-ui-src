import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { requiredMessage } from '../helpers';

/**
 * Payment information schema for order update
 * Fields: Payment-related amounts and payment method
 */
export const updatePaymentSchema = (t: TFunction) => {
  const nonNegativeMessage = t('order.update:form.paymentSection.validation.nonNegativeAmount');
  const amtTotalNonNegativeMessage = t(
    'order.update:form.paymentSection.validation.amtTotalNonNegative',
  );
  return yup.object({
    amtPurchaseTotal: yup.number().min(0, nonNegativeMessage).required(),
    amtPointUsing: yup.number().min(0, nonNegativeMessage).required(),
    amtCouponUsing: yup.number().min(0, nonNegativeMessage).required(),
    amtDiscount: yup.number().min(0, nonNegativeMessage).required(),
    taxCost: yup.number().min(0, nonNegativeMessage).required(),
    amtTotal: yup.number().min(0, amtTotalNonNegativeMessage).required(),
    amtShippingCharge: yup.number().min(0, nonNegativeMessage).required(),
    amtCodCharge: yup.number().min(0, nonNegativeMessage).required(),
    amtWrappingCharge: yup.number().min(0, nonNegativeMessage).required(),
    amtSundryCharge: yup.number().min(0, nonNegativeMessage).required(),
    amtPaymentTotal: yup.number().min(0, nonNegativeMessage).required(),
    paymentMethodCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.update:form.paymentSection.paymentMethodCode.validation.required',
        ),
      ),
    cntPurchased: yup.number().required(),
    cntSubscription: yup.number().required(),
  });
};
