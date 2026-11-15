import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { createBaseInfoSchema, updateBaseInfoSchema } from './baseInfoSchema';
import { createDimensionsSchema, updateDimensionsSchema } from './dimensionsSchema';
import { createExpirationSchema, updateExpirationSchema } from './expirationSchema';
import { createForeignShipSchema, updateForeignShipSchema } from './foreignShipSchema';
import { createImageSchema, updateImageSchema } from './imageSchema';
import { createOrderSupplierSchema } from './orderSupplierSchema';
import { createSetItemsSchema, updateSetItemsSchema } from './setItemsSchema';

// Re-export converters
export { convertCreateFormToDto, convertUpdateFormToDto } from './converters';

/**
 * Complete schema for creating an item.
 */
export const createItemSchema = (t: TFunction) =>
  yup.object({
    ...createBaseInfoSchema(t),
    ...createImageSchema(t),
    ...createDimensionsSchema(t),
    ...createOrderSupplierSchema(t),
    ...createSetItemsSchema(t),
    ...createForeignShipSchema(t),
    ...createExpirationSchema(t),
  });

export type CreateItemFormType = yup.InferType<ReturnType<typeof createItemSchema>>;

/**
 * Complete schema for updating an item.
 */
export const updateItemSchema = (t: TFunction) =>
  yup.object({
    updateDateTime: yup.string().required(),
    ...updateBaseInfoSchema(t),
    ...updateImageSchema(t),
    ...updateDimensionsSchema(t),
    ...createOrderSupplierSchema(t),
    ...updateSetItemsSchema(t),
    ...updateForeignShipSchema(t),
    ...updateExpirationSchema(t),
  });

export type UpdateItemFormType = yup.InferType<ReturnType<typeof updateItemSchema>>;
