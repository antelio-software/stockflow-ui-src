import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Set items schema (conditional validation based on setItemFlag)
 */
export const createSetItemsSchema = (t: TFunction) => {
  return {
    setItemFlag: yup.boolean().required(),
    setItems: yup.array().when('setItemFlag', {
      is: true,
      // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
      then: (schema) =>
        schema
          .of(
            yup.object({
              itemNo: yup
                .string()
                .required(t('item.create:form.itemSetSection.itemNo.validation.required')),
              itemName: yup
                .string()
                .required(t('item.create:form.itemSetSection.itemName.validation.required')),
              quantity: yup
                .number()
                .integer(t('item.create:form.itemSetSection.quantity.validation.positive'))
                .positive(t('item.create:form.itemSetSection.quantity.validation.positive'))
                .required(t('item.create:form.itemSetSection.quantity.validation.required')),
              salesPageURL: yup.string().nullable().optional(),
              itemTypeCode: yup.string().nullable().optional(),
            }),
          )
          .min(1, t('item.create:form.itemSetSection.validation.minItems')),
      otherwise: (schema) => schema.optional(),
    }),
  };
};

/**
 * Set items schema for update (includes removeSetItemNos)
 */
export const updateSetItemsSchema = (t: TFunction) => {
  return {
    setItemFlag: yup.boolean().required(),
    setItems: yup.array().when('setItemFlag', {
      is: true,
      // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
      then: (schema) =>
        schema
          .of(
            yup.object({
              itemNo: yup
                .string()
                .required(t('item.create:form.itemSetSection.itemNo.validation.required')),
              itemName: yup
                .string()
                .required(t('item.create:form.itemSetSection.itemName.validation.required')),
              quantity: yup
                .number()
                .integer(t('item.create:form.itemSetSection.quantity.validation.positive'))
                .positive(t('item.create:form.itemSetSection.quantity.validation.positive'))
                .required(t('item.create:form.itemSetSection.quantity.validation.required')),
              salesPageURL: yup.string().nullable().optional(),
              itemTypeCode: yup.string().nullable().optional(),
              isNew: yup.boolean().optional(),
            }),
          )
          .min(1, t('item.create:form.itemSetSection.validation.minItems')),
      otherwise: (schema) => schema.optional(),
    }),
    removeSetItemNos: yup.array().of(yup.string()).optional(),
  };
};
