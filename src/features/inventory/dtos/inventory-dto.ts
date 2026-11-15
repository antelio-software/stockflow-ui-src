export interface InventoryItemDto {
  siteName?: string | null;
  dateShippingDeadline?: string | null;
  qtyStockFree: number;
  qtyAllocated: number;
  qtyWaitAllocate: number;
  qtyArrival: number;
  qtyStock: number;
  itemName?: string | null;
  gtinCode?: string | null;
  itemNo: string;
  salesPageURL?: string | null;
}

export interface InternalGetInventoriesResponseDto {
  inventories: InventoryItemDto[];
  totalCount: number;
  qtyStockTotal: number;
}

export interface InternalGetInventoriesRequestDto {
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
  offset?: number;
  limit?: number;
}

export interface InternalCsvExportInventoriesRequestDto
  extends Omit<InternalGetInventoriesRequestDto, 'offset' | 'limit'> {
  exportFormatId: string;
}
