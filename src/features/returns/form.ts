import type { SearchParamValue } from '../../utils/searchUtil';

export interface SearchReturnsConditionFormType {
  returnNo?: string;
  orderNo?: string;
  cashOnDeliveryTransInvNo?: string;
  returnReason?: string;
  dateReturnFrom?: string;
  dateReturnTo?: string;
  limit?: number;
  offset?: number;
}

export type SearchReturnsConditionFormCompatible = SearchReturnsConditionFormType &
  Record<string, SearchParamValue>;
