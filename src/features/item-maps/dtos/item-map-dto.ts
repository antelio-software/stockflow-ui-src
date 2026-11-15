import type { ECSiteCodeValue, ItemMappingStatus } from '../../../shared/constants/const';

export interface InternalGetItemMapRequestDto {
  custShopCode?: string;
  itemNo?: string;
  ecItemNo?: string;
  gtinCode?: string;
  /**
   * offset
   */
  offset: number;
  /**
   * limit
   */
  limit: number;
}

export interface InternalGetItemMapResponseDto {
  itemMaps: InternalGetItemMapDetailDto[];
  totalCount: number;
}

export interface InternalGetItemMapsResponseDto {
  custShopCode: string;
  itemNo: string;
  itemName: string;
  salesPageURL?: string | null;
  ecItemNo: string;
  ecItemSKUNo?: string;
  ecColorCode: string;
  ecSizeCode: string;
  syncStockFlag: boolean;
  mappingStatus: ItemMappingStatus;
}

export interface InternalGetItemMapDetailDto {
  ecSiteCode: ECSiteCodeValue;

  custShopCode: string;

  custShopName?: string | null;

  ecSiteName: string;

  itemNo: string;

  itemTypeCode: string;

  salesPageURL?: string | null;

  itemName?: string | null;

  ecItemNo: string;

  ecItemSKUNo: string;

  ecColorCode: string;

  ecSizeCode: string;

  gtinCode?: string | null;

  syncStockFlag?: boolean | null;

  insertDateTime?: Date | null;

  setItems?: InternalGetItemMapDetailDto[] | null;
}

export interface InternalCreateItemMapsRequestDto {
  itemMaps: InternalItemMapDto[];
}

export interface InternalItemMapDto {
  custShopCode: string;
  itemNo: string;
  ecItemNo: string;
  ecItemSKUNo?: string;
  syncStockFlag: boolean;
}

export interface InternalCreateItemMapsResponseDto {
  itemNo: string;
  created: boolean;
  error?: {
    type?: string;
    message: string | unknown;
  };
}

export interface InternalDeleteItemMapRequestDto {
  custShopCode: string;
  itemNo: string;
  ecItemNo: string;
  ecItemSKUNo?: string;
  ecColorCode?: string;
  ecSizeCode?: string;
}

export interface InternalUpdateItemMapRequestDto {
  custShopCode: string;
  itemNo: string;
  ecItemNo: string;
  syncStockFlag: boolean;
}

export interface InternalUpdateItemMapsRequestDto {
  itemMaps: InternalUpdateItemMapEntryDto[];
}

export interface InternalUpdateItemMapEntryDto {
  itemNo: string;
  custShopCode: string;
  ecItemNo: string;
  syncStockFlag: boolean;
  ecItemSKUNo?: string;
  ecColorCode?: string;
  ecSizeCode?: string;
}

export interface InternalGetItemMapsFromCsvRequestDto {
  custShopCode: string;
  csvFile: File;
}

export interface InternalGetItemMapsFromECSiteApiRequestDto {
  custShopCode: string;
}
