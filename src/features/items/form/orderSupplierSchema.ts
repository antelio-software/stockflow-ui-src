import type { TFunction } from 'i18next';
import * as yup from 'yup';

export const createOrderSupplierSchema = (t: TFunction) => {
  return {
    supplierCode: yup
      .string()
      .max(20, t('item.create:form.itemOrderSupplierSection.supplierCode.validation.maxLength'))
      .optional(),
    qtyPOPoint: yup
      .number()
      .integer(t('item.create:form.itemOrderSupplierSection.qtyPOPoint.validation.integer'))
      .positive(t('item.create:form.itemOrderSupplierSection.qtyPOPoint.validation.positive'))
      .optional(),
    qtyPOLot: yup
      .number()
      .integer(t('item.create:form.itemOrderSupplierSection.qtyPOLot.validation.integer'))
      .positive(t('item.create:form.itemOrderSupplierSection.qtyPOLot.validation.positive'))
      .optional(),
  };
};
