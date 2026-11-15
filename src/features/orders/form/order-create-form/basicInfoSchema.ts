import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { requiredMessage } from '../helpers';

/**
 * Basic order information schema
 * Fields: dateOrder, orderNo, custShopCode
 */
export const basicInfoSchema = (t: TFunction) => {
  return yup.object({
    dateOrder: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.basicInfoSection.dateOrder.validation.required'),
      ),
    orderNo: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.basicInfoSection.orderNo.validation.required'),
      )
      .max(50, t('order.create:form.basicInfoSection.orderNo.validation.maxLength')),
    custShopCode: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.basicInfoSection.custShopCode.validation.required'),
      )
      .max(4, t('order.create:form.basicInfoSection.custShopCode.validation.maxLength')),
  });
};
