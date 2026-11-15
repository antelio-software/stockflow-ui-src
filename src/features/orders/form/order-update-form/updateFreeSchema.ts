import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalStringSchema } from '../helpers';

/**
 * Free text fields schema for order update
 * Fields: headText10, headText11, headText12, headText13, headText14
 */
export const updateFreeSchema = (_t: TFunction) => {
  return yup.object({
    headText10: optionalStringSchema(),
    headText11: optionalStringSchema(),
    headText12: optionalStringSchema(),
    headText13: optionalStringSchema(),
    headText14: optionalStringSchema(),
  });
};
