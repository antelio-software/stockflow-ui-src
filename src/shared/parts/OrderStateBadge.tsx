import { t } from 'i18next';
import {
  CUST_ORDER_STATE_CODE_OPERATING_SHIP_DISPLAY_MIN,
  ORDER_STATE_CODE_FOR_SEARCH,
} from '../constants/const';

export const resolveWaitForConfirmForStateBadge = (params: {
  waitForConfirmFlag?: boolean | null;
  waitForConfirmReason?: string | null;
}): boolean => {
  if (typeof params.waitForConfirmFlag === 'boolean') {
    return params.waitForConfirmFlag;
  }
  return Boolean(params.waitForConfirmReason?.trim());
};

const ORDER_STATUS_COLOR_MAP: Record<string, string> = {
  [ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP]: 'bg-green-500',
  [ORDER_STATE_CODE_FOR_SEARCH.SHIPPED]: 'bg-green-500',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_SHIP]: 'bg-gray-500',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_ALLOCATE]: 'bg-yellow-500',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_BUNDLE]: 'bg-yellow-500',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_CONFIRM]: 'bg-yellow-500',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_PAYED]: 'bg-yellow-500',
  [ORDER_STATE_CODE_FOR_SEARCH.PENDING]: 'bg-red-500',
} as const;

export const getOrderStateDotColor = (orderStateCode?: string): string => {
  if (!orderStateCode) return 'bg-gray-500';
  return ORDER_STATUS_COLOR_MAP[orderStateCode] || 'bg-gray-500';
};

export const getOrderStateDotColorWithWaitFlag = (
  orderStateCode?: string,
  waitForConfirmFlag?: boolean,
  custOrderStateCode?: string | null,
): string => {
  const parsedCustOrderStateCode = Number(custOrderStateCode);
  if (
    !Number.isNaN(parsedCustOrderStateCode) &&
    parsedCustOrderStateCode >= CUST_ORDER_STATE_CODE_OPERATING_SHIP_DISPLAY_MIN
  ) {
    return ORDER_STATUS_COLOR_MAP[ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP];
  }
  if (waitForConfirmFlag) {
    return ORDER_STATUS_COLOR_MAP[ORDER_STATE_CODE_FOR_SEARCH.PENDING];
  }
  return getOrderStateDotColor(orderStateCode);
};

const ORDER_STATUS_LABEL_MAP: Record<string, string> = {
  [ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP]: 'common:orderStateCode.operatingShip',
  [ORDER_STATE_CODE_FOR_SEARCH.SHIPPED]: 'common:orderStateCode.shipped',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_SHIP]: 'common:orderStateCode.waitShip',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_ALLOCATE]: 'common:orderStateCode.waitAllocate',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_BUNDLE]: 'common:orderStateCode.waitBundle',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_CONFIRM]: 'common:orderStateCode.waitConfirm',
  [ORDER_STATE_CODE_FOR_SEARCH.WAIT_PAYED]: 'common:orderStateCode.waitPayed',
  [ORDER_STATE_CODE_FOR_SEARCH.PENDING]: 'common:orderStateCode.pending',
} as const;

export const getOrderStateLabel = (orderStateCode?: string): string => {
  if (!orderStateCode) return t('common:orderStateCode.unknown');
  const labelKey = ORDER_STATUS_LABEL_MAP[orderStateCode];
  return labelKey ? t(labelKey) : t('common:orderStateCode.unknown');
};

export const getOrderStateLabelWithWaitFlag = (
  orderStateCode?: string,
  waitForConfirmFlag?: boolean,
  custOrderStateCode?: string | null,
): string => {
  const parsedCustOrderStateCode = Number(custOrderStateCode);
  if (
    !Number.isNaN(parsedCustOrderStateCode) &&
    parsedCustOrderStateCode >= CUST_ORDER_STATE_CODE_OPERATING_SHIP_DISPLAY_MIN
  ) {
    return t('common:orderStateCode.operatingShip');
  }
  if (waitForConfirmFlag) {
    return t('common:orderStateCode.pending');
  }
  return getOrderStateLabel(orderStateCode);
};
