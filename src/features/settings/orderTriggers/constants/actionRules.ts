const normalizeActionNameSys = (actionNameSys?: string) => (actionNameSys ?? '').toLowerCase();

const normalizeActionName = (actionName?: string) =>
  (actionName ?? '').replace(/\s/g, '').toLowerCase();

export const UPDATE_VALUE_NOT_REQUIRED_ACTIONS = new Set([
  'ChangeWaitForConfirm',
  'SetReceiptFlagOn',
]);

export const isUpdateValueNotRequiredAction = (actionNameSys?: string, actionName?: string) => {
  if (UPDATE_VALUE_NOT_REQUIRED_ACTIONS.has(actionNameSys ?? '')) return true;
  return isShippingHoldAction(actionNameSys, actionName);
};

export const isAddDetailLineAction = (actionNameSys?: string, actionName?: string) => {
  const normalizedSys = normalizeActionNameSys(actionNameSys);
  const normalizedName = normalizeActionName(actionName);
  const hasDetailAndAddInSys =
    normalizedSys.includes('detail') &&
    (normalizedSys.includes('add') ||
      normalizedSys.includes('append') ||
      normalizedSys.includes('insert'));

  return (
    normalizedName.includes('addlineitem') ||
    (normalizedName.includes('line') && normalizedName.includes('add')) ||
    hasDetailAndAddInSys
  );
};

export const isDeliveryMethodAction = (actionNameSys?: string) => {
  const normalized = normalizeActionNameSys(actionNameSys);
  return normalized.includes('deliverymethod') || normalized.includes('transporter');
};

export const isDelivSlipIssueMethodAction = (actionNameSys?: string, actionName?: string) => {
  const normalizedSys = normalizeActionNameSys(actionNameSys);
  const normalizedName = normalizeActionName(actionName);
  return (
    normalizedSys.includes('delivslipissuemethod') ||
    normalizedSys.includes('issueslipmethod') ||
    (normalizedName.includes('deliveryslip') && normalizedName.includes('change'))
  );
};

export const isPaymentMethodAction = (actionNameSys?: string) => {
  const normalized = normalizeActionNameSys(actionNameSys);
  return normalized.includes('paymentmethodcode') || normalized.includes('paymentmethod');
};

export const isEcOrderTypeAction = (actionNameSys?: string) => {
  const normalized = normalizeActionNameSys(actionNameSys);
  return normalized.includes('ecordertypecode') || normalized.includes('ordertypecode');
};

export const isSpecialPackingAction = (actionNameSys?: string, actionName?: string) => {
  const normalizedSys = normalizeActionNameSys(actionNameSys);
  const normalizedName = normalizeActionName(actionName);
  return (
    normalizedSys.includes('specialpacking') ||
    normalizedSys.includes('specialpackage') ||
    (normalizedName.includes('specialpacking') && normalizedName.includes('specify'))
  );
};

export const isShippingHoldAction = (actionNameSys?: string, actionName?: string) => {
  const normalizedSys = normalizeActionNameSys(actionNameSys);
  const normalizedName = normalizeActionName(actionName);
  return (
    normalizedSys.includes('shippinghold') ||
    normalizedSys.includes('hold') ||
    (normalizedName.includes('shipment') &&
      normalizedName.includes('hold') &&
      normalizedName.includes('change'))
  );
};
