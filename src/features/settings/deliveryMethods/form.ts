import type { TFunction } from 'i18next';
import * as yup from 'yup';

export const TRANSPORTER_NAME_FROM_MAX_LENGTH = 100;

export type DeliveryMethodsCreateFormValues = {
  custShopCode: string;
  transporterNameFrom: string;
  transporterCodeTo: string;
};

export const createDeliveryMethodsCreateSchema = (t: TFunction) =>
  yup.object({
    custShopCode: yup
      .string()
      .required(t('setting.delivery-methods:create.validation.shop.required')),
    transporterNameFrom: yup
      .string()
      .max(
        TRANSPORTER_NAME_FROM_MAX_LENGTH,
        t('setting.delivery-methods:create.validation.transporterFrom.maxLength'),
      )
      .optional(),
    transporterCodeTo: yup
      .string()
      .required(t('setting.delivery-methods:create.validation.transporterTo.required')),
  });
