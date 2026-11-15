import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Base information schema for item creation
 */
export const createBaseInfoSchema = (t: TFunction) => {
  return {
    itemGroupCode: yup.string().required(),
    idManageFlag: yup.boolean().optional(),
    caseShippingFlag: yup.boolean().optional(),
    itemName: yup
      .string()
      .max(300, t('item.create:form.itemBaseInfoSection.itemName.validation.maxLength'))
      .required(t('item.create:form.itemBaseInfoSection.itemName.validation.required')),
    itemNo: yup
      .string()
      .max(100, t('item.create:form.itemBaseInfoSection.itemNo.validation.maxLength'))
      .required(t('item.create:form.itemBaseInfoSection.itemNo.validation.required'))
      .matches(
        /^[a-zA-Z0-9_-]*$/,
        t('item.create:form.itemBaseInfoSection.itemNo.validation.alphanumeric'),
      ),
    itemTypeCode: yup.string().required(),
    gtinCode: yup
      .string()
      .max(20, t('item.create:form.itemBaseInfoSection.gtinCode.validation.maxLength'))
      .optional(),
  };
};

/**
 * Base information schema for item update (caseShippingFlag is optional, others are optional)
 */
export const updateBaseInfoSchema = (t: TFunction) => {
  return {
    itemGroupCode: yup.string().optional(),
    idManageFlag: yup.boolean().optional(),
    caseShippingFlag: yup.boolean().optional(),
    itemName: yup
      .string()
      .max(300, t('item.update:form.itemBaseInfoSection.itemName.validation.maxLength'))
      .optional(),
  };
};
