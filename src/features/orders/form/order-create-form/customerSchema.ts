import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { JP_POSTAL_CODE_PATTERN, optionalStringSchema, requiredMessage } from '../helpers';

/**
 * Customer information schema
 * Contains both shipping address and orderer address information
 * Fields: shipping*, order* (name, address, phone, etc.)
 */
export const customerSchema = (t: TFunction) => {
  return yup.object({
    // Shipping address fields
    shippingName: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.shippingName.validation.required'),
      )
      .max(150, t('order.create:form.customerSection.shippingName.validation.maxLength')),
    shippingNamePhonetic: optionalStringSchema().max(
      50,
      t('order.create:form.customerSection.shippingNamePhonetic.validation.maxLength'),
    ),
    shippingZipCode: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.shippingZipCode.validation.required'),
      )
      .max(10, t('order.create:form.customerSection.shippingZipCode.validation.maxLength'))
      .when('toOverseas', {
        is: false,
        // biome-ignore lint/suspicious/noThenProperty: yup when() API uses then for conditional schema
        then: (schema) =>
          schema.matches(JP_POSTAL_CODE_PATTERN, {
            message: t(
              'order.create:form.customerSection.shippingZipCode.validation.invalidFormat',
            ),
          }),
      }),
    shippingPrefName: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.create:form.customerSection.shippingPrefName.validation.required',
        ),
      )
      .max(20, t('order.create:form.customerSection.shippingPrefName.validation.maxLength')),
    shippingAddress1: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.create:form.customerSection.shippingAddress1.validation.required',
        ),
      )
      .max(100, t('order.create:form.customerSection.shippingAddress1.validation.maxLength')),
    shippingAddress2: optionalStringSchema().max(
      100,
      t('order.create:form.customerSection.shippingAddress2.validation.maxLength'),
    ),
    shippingAddress3: optionalStringSchema().max(
      100,
      t('order.create:form.customerSection.shippingAddress3.validation.maxLength'),
    ),
    shippingPhone: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.shippingPhone.validation.required'),
      )
      .max(30, t('order.create:form.customerSection.shippingPhone.validation.maxLength')),
    shippingFax: optionalStringSchema().max(
      30,
      t('order.create:form.customerSection.shippingFax.validation.maxLength'),
    ),
    shippingCompanyName: optionalStringSchema().max(
      40,
      t('order.create:form.customerSection.shippingCompanyName.validation.maxLength'),
    ),

    // Orderer address fields
    orderName: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.orderName.validation.required'),
      )
      .max(150, t('order.create:form.customerSection.orderName.validation.maxLength')),
    orderNamePhonetic: optionalStringSchema().max(
      50,
      t('order.create:form.customerSection.orderNamePhonetic.validation.maxLength'),
    ),
    orderZipCode: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.orderZipCode.validation.required'),
      )
      .max(10, t('order.create:form.customerSection.orderZipCode.validation.maxLength'))
      .when('toOverseas', {
        is: false,
        // biome-ignore lint/suspicious/noThenProperty: yup when() API uses then for conditional schema
        then: (schema) =>
          schema.matches(JP_POSTAL_CODE_PATTERN, {
            message: t('order.create:form.customerSection.orderZipCode.validation.invalidFormat'),
          }),
      }),
    orderPrefName: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.orderPrefName.validation.required'),
      )
      .max(20, t('order.create:form.customerSection.orderPrefName.validation.maxLength')),
    orderAddress1: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.orderAddress1.validation.required'),
      )
      .max(100, t('order.create:form.customerSection.orderAddress1.validation.maxLength')),
    orderAddress2: optionalStringSchema().max(
      100,
      t('order.create:form.customerSection.orderAddress2.validation.maxLength'),
    ),
    orderAddress3: optionalStringSchema().max(
      100,
      t('order.create:form.customerSection.orderAddress3.validation.maxLength'),
    ),
    orderPhone: yup
      .string()
      .required(
        requiredMessage(t, 'order.create:form.customerSection.orderPhone.validation.required'),
      )
      .max(30, t('order.create:form.customerSection.orderPhone.validation.maxLength')),
    orderFax: optionalStringSchema().max(
      30,
      t('order.create:form.customerSection.orderFax.validation.maxLength'),
    ),
    orderEMail: optionalStringSchema()
      .email(t('order.create:form.customerSection.orderEMail.validation.email'))
      .max(300, t('order.create:form.customerSection.orderEMail.validation.maxLength')),
    orderCompanyName: optionalStringSchema().max(
      40,
      t('order.create:form.customerSection.orderCompanyName.validation.maxLength'),
    ),
  });
};
