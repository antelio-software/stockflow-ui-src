import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalNumberSchema, optionalStringSchema } from '../helpers';

/**
 * Receipt information schema for order update
 * Fields: isIssueReceipt, dateReceipt, amtReceipt, receiptName, honorific, receiptDescription
 */
export const updateReceiptSchema = (_t: TFunction) => {
  return yup.object({
    isIssueReceipt: yup.boolean().required(),
    dateReceipt: optionalStringSchema(),
    amtReceipt: optionalNumberSchema(),
    receiptName: optionalStringSchema(),
    honorific: optionalStringSchema(),
    receiptDescription: optionalStringSchema(),
  });
};
