import type { TFunction } from 'i18next';
import * as yup from 'yup';

/**
 * Foreign expiration schema for item creation
 * (conditional validation based on checkDateExpirationFlag)
 */
export const createExpirationSchema = (t: TFunction) => {
  return {
    checkDateExpirationFlag: yup.boolean().required(),
    daysBeforeShippingDeadline: yup
      .number()
      .positive(
        t('item.create:form.itemExpirationSection.daysBeforeShippingDeadline.validation.positive'),
      )
      .when('checkDateExpirationFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t(
              'item.create:form.itemExpirationSection.daysBeforeShippingDeadline.validation.required',
            ),
          ),
        otherwise: (schema) => schema.optional(),
      }),
  };
};

export const updateExpirationSchema = (t: TFunction) => {
  return {
    checkDateExpirationFlag: yup.boolean().optional(),
    daysBeforeShippingDeadline: yup
      .number()
      .positive(
        t('item.update:form.itemExpirationSection.daysBeforeShippingDeadline.validation.positive'),
      )
      .when('checkDateExpirationFlag', {
        is: true,
        // biome-ignore lint/suspicious/noThenProperty: conditional schema validation
        then: (schema) =>
          schema.required(
            t(
              'item.update:form.itemExpirationSection.daysBeforeShippingDeadline.validation.required',
            ),
          ),
        otherwise: (schema) => schema.optional(),
      })
      .optional(),
  };
};
