import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Price, dimensions, and logistics information schema
 */
export const createDimensionsSchema = (t: TFunction) => {
  return {
    unitRetailPrice: yup
      .number()
      .positive(t('item.create:form.itemPriceInfoSection.unitRetailPrice.validation.positive'))
      .optional(),
    unitCostPrice: yup
      .number()
      .positive(t('item.create:form.itemPriceInfoSection.unitCostPrice.validation.positive'))
      .optional(),
    shippingTagContentsName: yup
      .string()
      .required(
        t('item.create:form.itemTransportSection.shippingTagContentsName.validation.required'),
      )
      .max(
        50,
        t('item.create:form.itemTransportSection.shippingTagContentsName.validation.maxLength'),
      ),
    sizeD: yup
      .number()
      .positive(t('item.create:form.itemTransportSection.sizeD.validation.positive'))
      .optional(),
    sizeW: yup
      .number()
      .positive(t('item.create:form.itemTransportSection.sizeW.validation.positive'))
      .optional(),
    sizeH: yup
      .number()
      .positive(t('item.create:form.itemTransportSection.sizeH.validation.positive'))
      .optional(),
    qtyPOPoint: yup
      .number()
      .integer(t('item.create:form.itemPriceInfoSection.qtyPOPoint.validation.positive'))
      .positive(t('item.create:form.itemPriceInfoSection.qtyPOPoint.validation.positive'))
      .optional(),
    qtyPOLot: yup
      .number()
      .integer(t('item.create:form.itemPriceInfoSection.qtyPOLot.validation.positive'))
      .positive(t('item.create:form.itemPriceInfoSection.qtyPOLot.validation.positive'))
      .optional(),
    supplierCode: yup
      .string()
      .max(20, t('item.create:form.itemPriceInfoSection.supplierCode.validation.maxLength'))
      .optional(),
    itemMemo: yup
      .string()
      .max(50, t('item.create:form.itemPriceInfoSection.itemMemo.validation.maxLength'))
      .optional(),
  };
};

/**
 * Price, dimensions, and logistics information schema for update (same as create)
 */
export const updateDimensionsSchema = (t: TFunction) => {
  return {
    unitRetailPrice: yup
      .number()
      .positive(t('item.update:form.itemPriceInfoSection.unitRetailPrice.validation.positive'))
      .optional(),
    unitCostPrice: yup
      .number()
      .positive(t('item.update:form.itemPriceInfoSection.unitCostPrice.validation.positive'))
      .optional(),
    shippingTagContentsName: yup
      .string()
      .max(
        50,
        t('item.update:form.itemTransportSection.shippingTagContentsName.validation.maxLength'),
      )
      .optional(),
    sizeD: yup
      .number()
      .positive(t('item.update:form.itemTransportSection.sizeD.validation.positive'))
      .optional(),
    sizeW: yup
      .number()
      .positive(t('item.update:form.itemTransportSection.sizeW.validation.positive'))
      .optional(),
    sizeH: yup
      .number()
      .positive(t('item.update:form.itemTransportSection.sizeH.validation.positive'))
      .optional(),
    qtyPOPoint: yup
      .number()
      .integer(t('item.update:form.itemPriceInfoSection.qtyPOPoint.validation.positive'))
      .positive(t('item.update:form.itemPriceInfoSection.qtyPOPoint.validation.positive'))
      .optional(),
    qtyPOLot: yup
      .number()
      .integer(t('item.update:form.itemPriceInfoSection.qtyPOLot.validation.positive'))
      .positive(t('item.update:form.itemPriceInfoSection.qtyPOLot.validation.positive'))
      .optional(),
    supplierCode: yup
      .string()
      .max(20, t('item.update:form.itemPriceInfoSection.supplierCode.validation.maxLength'))
      .optional(),
    itemMemo: yup
      .string()
      .max(50, t('item.update:form.itemPriceInfoSection.itemMemo.validation.maxLength'))
      .optional(),
  };
};
