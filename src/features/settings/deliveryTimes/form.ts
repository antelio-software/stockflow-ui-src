import type { TFunction } from 'i18next';
import * as yup from 'yup';

export const DELIVERY_TIME_NAME_FROM_MAX_LENGTH = 100;

export type DeliveryTimesCreateFormValues = {
  custShopCode: string;
  transporterCode: string;
  deliveryTimeNameFrom: string;
  deliveryTimeCodeTo: string;
};

export const createDeliveryTimesCreateSchema = (t: TFunction) =>
  yup.object({
    custShopCode: yup
      .string()
      .required(t('setting.delivery-times:create.validation.shop.required')),
    transporterCode: yup
      .string()
      .required(t('setting.delivery-times:create.validation.transporter.required')),
    deliveryTimeNameFrom: yup
      .string()
      .max(
        DELIVERY_TIME_NAME_FROM_MAX_LENGTH,
        t('setting.delivery-times:create.validation.deliveryTimeFrom.maxLength'),
      )
      .required(t('setting.delivery-times:create.validation.deliveryTimeFrom.required')),
    deliveryTimeCodeTo: yup
      .string()
      .required(t('setting.delivery-times:create.validation.deliveryTimeTo.required')),
  });
