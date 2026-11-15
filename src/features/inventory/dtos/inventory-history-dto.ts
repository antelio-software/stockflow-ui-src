export interface InventoryHistoryItemDto {
  siteName?: string | null;
  amtStockTotal?: number | null;
  unitCostPrice?: number | null;
  qtyStock: number;
  itemName?: string | null;
  gtinCode?: string | null;
  itemNo: string;
  salesPageURL?: string | null;
}

export interface InternalGetInventoriesHistoryResponseDto {
  inventoriesHistory: InventoryHistoryItemDto[];
  totalCount: number;
  qtyStockTotal: number;
}

export interface InternalGetInventoriesHistoryRequestDto {
  dateTarget: string;
  siteCode?: string;
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  itemTypeCode?: string;
  showQtyZeroFlag?: boolean;
  offset?: number;
  limit?: number;
}

export type InternalCsvExportInventoriesHistoryRequestDto = Omit<
  InternalGetInventoriesHistoryRequestDto,
  'offset' | 'limit'
>;
