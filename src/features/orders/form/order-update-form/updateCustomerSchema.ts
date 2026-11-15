import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { JP_POSTAL_CODE_PATTERN, optionalStringSchema, requiredMessage } from '../helpers';

/**
 * Customer information schema for order update
 * Contains both shipping address and orderer address information
 * Fields: shipping*, order* (name, address, phone, etc.)
 */
export const updateCustomerSchema = (t: TFunction) => {
  return yup.object({
    toOverseas: yup.boolean().required(),
    shippingCountryCode: optionalStringSchema(),

    // Shipping address fields
    shippingName: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.shippingName.validation.required'),
      ),
    shippingNamePhonetic: optionalStringSchema(),
    shippingZipCode: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.shippingZipCode.validation.required'),
      )
      .when('toOverseas', {
        is: false,
        // biome-ignore lint/suspicious/noThenProperty: yup when() API uses then for conditional schema
        then: (schema) =>
          schema.matches(JP_POSTAL_CODE_PATTERN, {
            message: t(
              'order.update:form.customerSection.shippingZipCode.validation.invalidFormat',
            ),
          }),
      }),
    shippingPrefName: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.update:form.customerSection.shippingPrefName.validation.required',
        ),
      ),
    shippingAddress1: yup
      .string()
      .required(
        requiredMessage(
          t,
          'order.update:form.customerSection.shippingAddress1.validation.required',
        ),
      ),
    shippingAddress2: optionalStringSchema(),
    shippingAddress3: optionalStringSchema(),
    shippingPhone: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.shippingPhone.validation.required'),
      ),
    shippingFax: optionalStringSchema(),
    shippingCompanyName: optionalStringSchema(),

    // Orderer address fields
    orderName: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.orderName.validation.required'),
      ),
    orderNamePhonetic: optionalStringSchema(),
    orderZipCode: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.orderZipCode.validation.required'),
      )
      .when('toOverseas', {
        is: false,
        // biome-ignore lint/suspicious/noThenProperty: yup when() API uses then for conditional schema
        then: (schema) =>
          schema.matches(JP_POSTAL_CODE_PATTERN, {
            message: t('order.update:form.customerSection.orderZipCode.validation.invalidFormat'),
          }),
      }),
    orderPrefName: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.orderPrefName.validation.required'),
      ),
    orderAddress1: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.orderAddress1.validation.required'),
      ),
    orderAddress2: optionalStringSchema(),
    orderAddress3: optionalStringSchema(),
    orderPhone: yup
      .string()
      .required(
        requiredMessage(t, 'order.update:form.customerSection.orderPhone.validation.required'),
      ),
    orderFax: optionalStringSchema(),
    orderEMail: optionalStringSchema(),
    orderCompanyName: optionalStringSchema(),
  });
};
