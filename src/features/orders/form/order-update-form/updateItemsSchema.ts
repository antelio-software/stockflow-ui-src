import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { ALLOCATION_STATUSES_QTY_READONLY } from '../../../../shared/constants/const';
import {
  optionalNumberSchema,
  optionalStringSchema,
  requiredMessage,
  transformNumber,
} from '../helpers';

/**
 * Order update items schema
 * Fields: updateOrderItems (array of items with ecIdNo, qtyOrder, etc.)
 */
export const updateItemsSchema = (t: TFunction) => {
  const isQtyReadonlyStatus = (siteAllocateState: unknown): boolean =>
    typeof siteAllocateState === 'string' &&
    ALLOCATION_STATUSES_QTY_READONLY.includes(siteAllocateState);

  return yup.object({
    updateOrderItems: yup
      .array()
      .of(
        yup.object({
          ecIdNo: yup
            .string()
            .when('isNew', ([isNew], schema) => (isNew ? schema.optional() : schema.required())),
          custOrderNo: yup
            .string()
            .when('isNew', ([isNew], schema) => (isNew ? schema.optional() : schema.required())),
          qtyOrder: yup
            .number()
            .transform(transformNumber)
            .typeError(
              requiredMessage(
                t,
                'order.update:form.updateOrderItemsSection.qtyOrder.validation.required',
              ),
            )
            .integer(t('order.update:form.updateOrderItemsSection.qtyOrder.validation.positive'))
            .min(0, t('order.update:form.updateOrderItemsSection.qtyOrder.validation.positive'))
            .required(
              requiredMessage(
                t,
                'order.update:form.updateOrderItemsSection.qtyOrder.validation.required',
              ),
            ),
          originalQtyOrder: yup.number().required(),
          isNew: yup.boolean().required(),
          // Display-only fields (optional for new items so empty rows don't block save)
          siteAllocateState: yup
            .string()
            .when('isNew', ([isNew], schema) => (isNew ? schema.optional() : schema.required())),
          itemNo: yup
            .string()
            .when(['isNew', 'siteAllocateState'], ([isNew, siteAllocateState], schema) =>
              isNew || isQtyReadonlyStatus(siteAllocateState)
                ? schema.optional()
                : schema.required(),
            ),
          gtinCode: yup
            .string()
            .when(['isNew', 'siteAllocateState'], ([isNew, siteAllocateState], schema) =>
              isNew || isQtyReadonlyStatus(siteAllocateState)
                ? schema.optional()
                : schema.required(),
            ),
          itemName: yup
            .string()
            .when(['isNew', 'siteAllocateState'], ([isNew, siteAllocateState], schema) =>
              isNew || isQtyReadonlyStatus(siteAllocateState)
                ? schema.optional()
                : schema.required(),
            ),
          unitPrice: optionalNumberSchema().min(
            0,
            t('order.update:form.updateOrderItemsSection.unitPrice.validation.min'),
          ),
          qtySiteAllocate: yup
            .number()
            .when('isNew', ([isNew], schema) => (isNew ? schema.optional() : schema.required())),
          salesPageURL: optionalStringSchema().nullable(),
        }),
      )
      .min(0),
  });
};
