import type { TFunction } from 'i18next';
import * as yup from 'yup';
import {
  optionalNumberSchema,
  optionalStringSchema,
  requiredMessage,
  transformNumber,
} from '../helpers';

/**
 * Order items schema
 * Fields: ecOrderItems (array of items with ecItemNo, itemName, qtyOrder, unitPrice)
 */
const unitPriceRequiredMessage = (t: TFunction) =>
  requiredMessage(t, 'order.create:form.orderItemsSection.unitPrice.validation.required');

export const itemsSchema = (t: TFunction) => {
  return yup.object({
    ecOrderItems: yup
      .array()
      .of(
        yup.object({
          ecItemNo: yup
            .string()
            .required(
              requiredMessage(t, 'order.create:form.orderItemsSection.itemNo.validation.required'),
            )
            .max(100, t('order.create:form.orderItemsSection.itemNo.validation.maxLength')),
          itemName: optionalStringSchema(),
          qtyOrder: yup
            .number()
            .transform(transformNumber)
            .typeError(
              requiredMessage(
                t,
                'order.create:form.orderItemsSection.qtyOrder.validation.required',
              ),
            )
            .integer(t('order.create:form.orderItemsSection.qtyOrder.validation.positive'))
            .positive(t('order.create:form.orderItemsSection.qtyOrder.validation.positive'))
            .required(
              requiredMessage(
                t,
                'order.create:form.orderItemsSection.qtyOrder.validation.required',
              ),
            ),
          unitPrice: optionalNumberSchema().min(
            0,
            t('order.create:form.orderItemsSection.unitPrice.validation.min'),
          ),
        }),
      )
      .min(1, t('order.create:form.orderItemsSection.validation.minItems'))
      .test('unitPriceRequiredWhenOverseas', unitPriceRequiredMessage(t), function (items) {
        const root = this.parent;
        if (!root?.toOverseas) return true;
        const isEmptyOrInvalid = (v: unknown): boolean =>
          v == null || v === '' || (typeof v === 'number' && Number.isNaN(v));
        const firstInvalidIndex = items?.findIndex((item) => isEmptyOrInvalid(item.unitPrice));
        if (firstInvalidIndex === undefined || firstInvalidIndex === -1) return true;
        return this.createError({
          path: `${this.path}[${firstInvalidIndex}].unitPrice`,
          message: unitPriceRequiredMessage(t),
        });
      }),
  });
};
