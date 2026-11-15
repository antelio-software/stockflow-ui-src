import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Foreign shipping information schema for item creation
 * (conditional validation based on foreignItemFlag)
 */
export const createForeignShipSchema = (t: TFunction) => {
  return {
    foreignItemFlag: yup.boolean().required(),
    hSCode: yup
      .string()
      .max(30, t('item.create:form.itemForeignShipSection.hSCode.validation.maxLength'))
      .matches(/^[0-9]*$/, t('item.create:form.itemForeignShipSection.hSCode.validation.numeric'))
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(t('item.create:form.itemForeignShipSection.hSCode.validation.required')),
        otherwise: (schema) => schema.optional(),
      }),
    originCountryCode: yup
      .string()
      .max(3, t('item.create:form.itemForeignShipSection.originCountryCode.validation.maxLength'))
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t('item.create:form.itemForeignShipSection.originCountryCode.validation.required'),
          ),
        otherwise: (schema) => schema.optional(),
      }),
    productHSDescription1: yup
      .string()
      .max(
        50,
        t('item.create:form.itemForeignShipSection.productHSDescription1.validation.maxLength'),
      )
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t('item.create:form.itemForeignShipSection.productHSDescription1.validation.required'),
          ),
        otherwise: (schema) => schema.optional(),
      }),
    productHSDescription2: yup
      .string()
      .max(
        50,
        t('item.create:form.itemForeignShipSection.productHSDescription2.validation.maxLength'),
      )
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t('item.create:form.itemForeignShipSection.productHSDescription2.validation.required'),
          ),
        otherwise: (schema) => schema.optional(),
      }),
  };
};

/**
 * Foreign shipping information schema for item update
 * (uses 'item.update' translation namespace)
 */
export const updateForeignShipSchema = (t: TFunction) => {
  return {
    foreignItemFlag: yup.boolean().required(),
    hSCode: yup
      .string()
      .max(30, t('item.create:form.itemForeignShipSection.hSCode.validation.maxLength'))
      .matches(/^[0-9]*$/, t('item.update:form.itemForeignShipSection.hSCode.validation.numeric'))
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(t('item.update:form.itemForeignShipSection.hSCode.validation.required')),
        otherwise: (schema) => schema.optional(),
      }),
    originCountryCode: yup
      .string()
      .max(3, t('item.create:form.itemForeignShipSection.originCountryCode.validation.maxLength'))
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t('item.update:form.itemForeignShipSection.originCountryCode.validation.required'),
          ),
        otherwise: (schema) => schema.optional(),
      }),
    productHSDescription1: yup
      .string()
      .max(
        50,
        t('item.create:form.itemForeignShipSection.productHSDescription1.validation.maxLength'),
      )
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t('item.update:form.itemForeignShipSection.productHSDescription1.validation.required'),
          ),
        otherwise: (schema) => schema.optional(),
      }),
    productHSDescription2: yup
      .string()
      .max(
        50,
        t('item.create:form.itemForeignShipSection.productHSDescription2.validation.maxLength'),
      )
      .when('foreignItemFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t('item.update:form.itemForeignShipSection.productHSDescription2.validation.required'),
          ),
        otherwise: (schema) => schema.optional(),
      }),
  };
};
