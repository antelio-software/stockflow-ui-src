export * from './form/index';

/**
 * Search condition type for querying items
 */
export interface SearchItemsConditionFormType {
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  itemTypeCode?: string;
  setItemFlag?: boolean;
  limit?: number;
  offset?: number;
}
