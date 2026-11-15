import type { SearchParamValue } from '../../utils/searchUtil';

export interface SearchInventoriesConditionFormType {
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  itemTypeCode?: string;
  dateShippingDeadlineFrom?: string;
  dateShippingDeadlineTo?: string;
  siteCode?: string;
  showArrivalFlag?: boolean;
  showQtyWaitAllocate?: boolean;
  showQtyZeroFlag?: boolean;
  limit?: number;
  offset?: number;
}

// Ensures compatibility with SearchUtil helper types
export type SearchInventoriesConditionFormCompatible = SearchInventoriesConditionFormType &
  Record<string, SearchParamValue>;

export interface SearchInventoriesHistoryConditionFormType {
  dateTarget: string;
  siteCode?: string;
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  itemTypeCode?: string;
  showQtyZeroFlag?: boolean;
  limit?: number;
  offset?: number;
}
