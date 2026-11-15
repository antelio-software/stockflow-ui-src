import { t } from 'i18next';
import { PO_STATE_CODE } from '../constants/const';

const PO_STATUS_COLOR_MAP: Record<string, string> = {
  [PO_STATE_CODE.AWAITING_ARRIVAL]: 'bg-gray-400',
  [PO_STATE_CODE.RECEIVED]: 'bg-blue-400',
  [PO_STATE_CODE.AWAITING_STORAGE]: 'bg-yellow-400',
} as const;

export const getPOStateDotColor = (poStateCode?: string): string => {
  if (!poStateCode) return 'bg-gray-300';
  return PO_STATUS_COLOR_MAP[poStateCode] || 'bg-gray-300';
};

const PO_STATUS_LABEL_MAP: Record<string, string> = {
  [PO_STATE_CODE.AWAITING_ARRIVAL]: 'arrival.plan:table.status.awaitingArrival',
  [PO_STATE_CODE.RECEIVED]: 'arrival.plan:table.status.received',
  [PO_STATE_CODE.AWAITING_STORAGE]: 'arrival.plan:table.status.awaitingStorage',
} as const;

export const getPOStateLabel = (poStateCode?: string): string => {
  if (!poStateCode) return t('arrival.plan:table.status.unknown');
  const labelKey = PO_STATUS_LABEL_MAP[poStateCode];
  return labelKey ? t(labelKey) : t('arrival.plan:table.status.unknown');
};
