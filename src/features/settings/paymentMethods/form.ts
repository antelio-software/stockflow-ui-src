import type { TFunction } from 'i18next';
import * as yup from 'yup';

export type PaymentMethodsCreateFormValues = {
  custShopCode: string;
  paymentMethodNameFrom: string;
  paymentMethodCodeTo: string;
};

export const defaultPaymentMethodsCreateFormValues: PaymentMethodsCreateFormValues = {
  custShopCode: '',
  paymentMethodNameFrom: '',
  paymentMethodCodeTo: '',
};

export const paymentMethodsCreateFormSchema = (t: TFunction) =>
  yup.object({
    custShopCode: yup
      .string()
      .required(t('setting.payment-methods:create.validation.shop.required')),
    paymentMethodNameFrom: yup
      .string()
      .max(100, t('setting.payment-methods:create.validation.paymentMethodFrom.maxLength'))
      .trim()
      .required(t('setting.payment-methods:create.validation.paymentMethodFrom.required')),
    paymentMethodCodeTo: yup
      .string()
      .required(t('setting.payment-methods:create.validation.paymentMethodTo.required')),
  });
