import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalNumberSchema, optionalStringSchema } from '../helpers';

/**
 * Receipt information schema
 * Fields: isIssueReceipt, receiptIssueDate, receiptAmount, receiptAddress, receiptTitle, receiptNote
 */
export const receiptSchema = (_t: TFunction) => {
  return yup.object({
    isIssueReceipt: yup.boolean().required(),
    receiptIssueDate: optionalStringSchema(),
    receiptAmount: optionalNumberSchema(),
    receiptAddress: optionalStringSchema(),
    receiptTitle: optionalStringSchema(),
    receiptNote: optionalStringSchema(),
  });
};
