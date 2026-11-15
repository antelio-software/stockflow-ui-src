export const DEFAULT_COMPARE_VALUE = 'On error';

export const EXCLUDED_COMPARE_VALUE_SUBJECT_NAME_SYS_SET = new Set([
  'deliveryMethod',
  'ecOrderTypeCode',
  'paymentMethodCode',
  'amtPaymentTotal',
  'cntPurchased',
  'cntSubscription',
  'amtPurchaseTotal',
  'amtSundryCharge',
  'amtTotal',
  'qtyTotal',
]);

export const EXCLUDED_COMPARE_VALUE_SUBJECT_NAME_SET = new Set([
  '(after slip merge) Item total',
  '(Before conversion) Delivery Method',
  'Order Type',
  '(After conversion) Payment Method',
  'Total Payment',
  'Purchase Count',
  'Subscription Order Count',
  'Item Total Amount',
  'Other Fees',
  'Total Amount',
  'Total Quantity',
]);

export const NUMERIC_STEPPER_SUBJECT_NAME_SYS_SET = new Set([
  'amtPurchaseTotal',
  'amtPaymentTotal',
  'cntPurchased',
  'cntSubscription',
  'amtSundryCharge',
  'amtTotal',
  'qtyTotal',
]);

export const NUMERIC_COMPARISON_NAME_SYS_SET = new Set([
  'equalTo',
  'notEqualTo',
  'greaterThan',
  'greaterThanOrEqualTo',
  'lessThan',
  'lessThanOrEqualTo',
]);

export const NUMERIC_ONLY_COMPARISON_NAME_SYS_SET = new Set([
  'greaterThan',
  'greaterThanOrEqualTo',
  'lessThan',
  'lessThanOrEqualTo',
]);

export const NUMERIC_STEPPER_SUBJECT_NAME_SET = new Set([
  '(after slip merge) Item total',
  'Total Payment',
  'Purchase Count',
  'Subscription Order Count',
  'Item Total Amount',
  'Other Fees',
  'Total Amount',
  'Total Quantity',
]);

// Normalize compatibility forms (e.g. width variants of parentheses) to their canonical form.
const normalizeSubjectName = (subjectName: string) => subjectName.normalize('NFKC');

const isSlipTotalSubjectName = (normalizedName: string) => {
  const lower = normalizedName.toLowerCase();
  return (
    lower.includes('after slip') &&
    (lower.includes('merge') || lower.includes('consolidation')) &&
    lower.includes('item total')
  );
};

export const isExcludedBySubjectName = (subjectName: string) => {
  if (subjectName === '') {
    return false;
  }

  if (EXCLUDED_COMPARE_VALUE_SUBJECT_NAME_SET.has(subjectName)) {
    return true;
  }

  const normalizedName = normalizeSubjectName(subjectName);
  if (EXCLUDED_COMPARE_VALUE_SUBJECT_NAME_SET.has(normalizedName)) {
    return true;
  }

  return isSlipTotalSubjectName(normalizedName);
};

export const isNumericStepperSubjectName = (subjectName: string) => {
  if (subjectName === '') {
    return false;
  }

  if (NUMERIC_STEPPER_SUBJECT_NAME_SET.has(subjectName)) {
    return true;
  }

  const normalizedName = normalizeSubjectName(subjectName);
  if (NUMERIC_STEPPER_SUBJECT_NAME_SET.has(normalizedName)) {
    return true;
  }

  return isSlipTotalSubjectName(normalizedName);
};
