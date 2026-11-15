import { ORDER_STATE_CODE_FOR_SEARCH } from '../../../shared/constants/const';

export const canEditOrder = (
  orderStateCode?: string | null,
  custOrderStateCode?: string | null,
) => {
  const parsedCustOrderStateCode = Number(custOrderStateCode);
  if (Number.isNaN(parsedCustOrderStateCode)) {
    return orderStateCode !== ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP;
  }

  return (
    orderStateCode !== ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP && parsedCustOrderStateCode < 340
  );
};
