import {
  isAddDetailLineAction,
  isDelivSlipIssueMethodAction,
  isDeliveryMethodAction,
  isEcOrderTypeAction,
  isPaymentMethodAction,
  isShippingHoldAction,
  isSpecialPackingAction,
  isUpdateValueNotRequiredAction,
} from '../../../../src/features/settings/orderTriggers/constants/actionRules';
import {
  isExcludedBySubjectName,
  isNumericStepperSubjectName,
} from '../../../../src/features/settings/orderTriggers/constants/subjectRules';

// ─── subjectRules ─────────────────────────────────────────

describe('isExcludedBySubjectName', () => {
  it('Returns false for an empty string', () => {
    expect(isExcludedBySubjectName('')).toBe(false);
  });

  it('Returns true for a matching item name', () => {
    expect(isExcludedBySubjectName('Order Type')).toBe(true);
    expect(isExcludedBySubjectName('Purchase Count')).toBe(true);
    expect(isExcludedBySubjectName('Total Amount')).toBe(true);
  });

  it('Returns false for a non-matching item name', () => {
    expect(isExcludedBySubjectName('Buyer Name')).toBe(false);
  });

  it('Also returns true for the post-slip-merge item total with narrow parentheses', () => {
    expect(isExcludedBySubjectName('(After Slip Consolidation) Item Total')).toBe(true);
  });

  it('Also returns true for the post-slip-merge item total with wide parentheses', () => {
    expect(isExcludedBySubjectName('(after slip merge) Item total')).toBe(true);
  });
});

describe('isNumericStepperSubjectName', () => {
  it('Returns false for an empty string', () => {
    expect(isNumericStepperSubjectName('')).toBe(false);
  });

  it('Returns true for item names targeted by the numeric stepper', () => {
    expect(isNumericStepperSubjectName('Purchase Count')).toBe(true);
    expect(isNumericStepperSubjectName('Total Amount')).toBe(true);
    expect(isNumericStepperSubjectName('Total Quantity')).toBe(true);
  });

  it('Returns false for item names not targeted by the numeric stepper', () => {
    expect(isNumericStepperSubjectName('Buyer Name')).toBe(false);
  });

  it('Also returns true for the post-slip-merge item total with narrow parentheses', () => {
    expect(isNumericStepperSubjectName('(After Slip Consolidation) Item Total')).toBe(true);
  });
});

// ─── actionRules ──────────────────────────────────────────

describe('isAddDetailLineAction', () => {
  it('true for the action name that adds detail lines', () => {
    expect(isAddDetailLineAction(undefined, 'Add Line Item')).toBe(true);
  });

  it('true if sysName contains detail and add', () => {
    expect(isAddDetailLineAction('addDetailLine')).toBe(true);
  });

  it('true if sysName contains detail and insert', () => {
    expect(isAddDetailLineAction('insertDetailLine')).toBe(true);
  });

  it('false for an unrelated action name', () => {
    expect(isAddDetailLineAction('shippingHold', 'Shipment hold')).toBe(false);
  });
});

describe('isDeliveryMethodAction', () => {
  it('true for a sysName containing deliverymethod', () => {
    expect(isDeliveryMethodAction('changeDeliveryMethod')).toBe(true);
  });

  it('true for a sysName containing transporter', () => {
    expect(isDeliveryMethodAction('updateTransporter')).toBe(true);
  });

  it('false for an unrelated sysName', () => {
    expect(isDeliveryMethodAction('shippingHold')).toBe(false);
  });
});

describe('isDelivSlipIssueMethodAction', () => {
  it('true for a sysName containing delivslipissuemethod', () => {
    expect(isDelivSlipIssueMethodAction('changeDelivSlipIssueMethod')).toBe(true);
  });

  it('true for an action name containing Delivery Slip settings and change', () => {
    expect(isDelivSlipIssueMethodAction(undefined, 'Change Delivery Slip settings')).toBe(true);
  });

  it('false for an unrelated sysName', () => {
    expect(isDelivSlipIssueMethodAction('shippingHold')).toBe(false);
  });
});

describe('isPaymentMethodAction', () => {
  it('true for a sysName containing paymentmethodcode', () => {
    expect(isPaymentMethodAction('changePaymentMethodCode')).toBe(true);
  });

  it('false for an unrelated sysName', () => {
    expect(isPaymentMethodAction('shippingHold')).toBe(false);
  });
});

describe('isEcOrderTypeAction', () => {
  it('true for a sysName containing ecordertypecode', () => {
    expect(isEcOrderTypeAction('changeEcOrderTypeCode')).toBe(true);
  });

  it('false for an unrelated sysName', () => {
    expect(isEcOrderTypeAction('shippingHold')).toBe(false);
  });
});

describe('isSpecialPackingAction', () => {
  it('true for a sysName containing specialpacking', () => {
    expect(isSpecialPackingAction('setSpecialPacking')).toBe(true);
  });

  it('true for an action name containing special packing and specify', () => {
    expect(isSpecialPackingAction(undefined, 'Specify Special Packing')).toBe(true);
  });

  it('false for an unrelated sysName', () => {
    expect(isSpecialPackingAction('shippingHold')).toBe(false);
  });
});

describe('isShippingHoldAction', () => {
  it('true for a sysName containing shippinghold', () => {
    expect(isShippingHoldAction('shippingHold')).toBe(true);
  });

  it('true for an action name containing Shipment hold and change', () => {
    expect(isShippingHoldAction(undefined, 'Change to Shipment On Hold')).toBe(true);
  });

  it('false for an unrelated sysName', () => {
    expect(isShippingHoldAction('changePaymentMethodCode')).toBe(false);
  });
});

describe('isUpdateValueNotRequiredAction', () => {
  it('true for ChangeWaitForConfirm', () => {
    expect(isUpdateValueNotRequiredAction('ChangeWaitForConfirm')).toBe(true);
  });

  it('true for SetReceiptFlagOn', () => {
    expect(isUpdateValueNotRequiredAction('SetReceiptFlagOn')).toBe(true);
  });

  it('true for shippingHold types', () => {
    expect(isUpdateValueNotRequiredAction('shippingHold')).toBe(true);
  });

  it('false for other actions', () => {
    expect(isUpdateValueNotRequiredAction('changeDeliveryMethod')).toBe(false);
  });
});
