import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalStringSchema } from '../helpers';

/**
 * Wait confirmation schema for order update
 * Fields: waitForConfirmFlag, waitForConfirmReason
 */
export const updateWaitSchema = (_t: TFunction) => {
  return yup.object({
    waitForConfirmFlag: yup.boolean().required(),
    waitForConfirmReason: optionalStringSchema(),
  });
};
