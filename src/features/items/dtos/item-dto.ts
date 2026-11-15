import type { ItemTransporterCodeValue } from '../../../shared/constants/const';

export interface ItemDto {
  salesPageURL?: string;
  itemTypeCode?: string;
  itemNo: string;
  gtinCode?: string;
  itemName?: string;
  /**
  
   */
  unitRetailPrice?: number | null;
  /**
  
   */
  unitCostPrice?: number | null;
  supplierCode?: string;
  supplierName?: string;
  checkDateExpirationFlag?: boolean | string;
  daysBeforeShippingDeadline?: number;
  setItems?: {
    itemNo: string;
    itemTypeCode?: string;
    salesPageURL?: string;
  }[];
}

export interface InternalGetItemResponseDto {
  items: ItemDto[];
  totalCount: number;
}

export interface InternalCreateItemRequestDto {
  itemGroupCode: string;
  idManageFlag: string;
  caseShippingFlag: string;
  itemName: string;
  itemNo: string;
  itemTypeCode: string;
  checkDateExpirationFlag: string;
  daysBeforeShippingDeadline?: number;
  foreignItemFlag: string;
  setItemFlag: string;
  itemImage?: File;
  salesPageURL?: string;
  gtinCode?: string;
  /**
  
   */
  unitRetailPrice?: number;
  /**
  
   */
  unitCostPrice?: number;
  shippingTagContentsName?: string;
  sizeD?: number;
  sizeW?: number;
  sizeH?: number;
  /**
  
   */
  qtyPOPoint?: number;
  /**
  
   */
  qtyPOLot?: number;
  supplierCode?: string;
  itemMemo?: string;
  hSCode?: string;
  originCountryCode?: string;
  productHSDescription1?: string;
  productHSDescription2?: string;
  setItems?: InternalSetItemDto[];
  updateDateTime?: string;
}

export interface InternalUpdateItemRequestDto {
  itemNo: string;
  setItemFlag: boolean;
  idManageFlag: boolean;
  caseShippingFlag: boolean;
  foreignItemFlag: boolean;
  checkDateExpirationFlag?: boolean;
  daysBeforeShippingDeadline?: number;
  updateDateTime: string;
  itemName?: string;
  itemImage?: File;
  itemGroupCode?: string;
  salesPageURL?: string;
  shippingTagContentsName?: string;
  itemMemo?: string;
  /**
  
   */
  unitRetailPrice?: number;
  /**
  
   */
  unitCostPrice?: number;
  sizeD?: number;
  sizeW?: number;
  sizeH?: number;
  /**
  
   */
  qtyPOPoint?: number;
  /**
  
   */
  qtyPOLot?: number;
  supplierCode?: string;
  hSCode?: string;
  originCountryCode?: string;
  productHSDescription1?: string;
  productHSDescription2?: string;
  setItems?: InternalSetItemDto[];
  removeSetItemNos?: string[];
}

export interface InternalSetItemDto {
  itemNo: string;

  itemName: string;

  qtyInSet: number;

  salesPageURL?: string;
}

export interface InternalGetItemInfoResponseDto {
  salesPageURL?: string;
  itemName?: string | null;
  itemMemo?: string;
  itemNo: string;
  gtinCode: string;
  itemGroupCode?: string;
  itemTypeCode: string;
  idManageFlag?: boolean;
  caseShippingFlag?: boolean;
  unitRetailPrice?: number;
  unitCostPrice?: number;
  shippingTagContentsName?: string;
  sizeD?: number;
  sizeW?: number;
  sizeH?: number;
  qtyPOPoint?: number;
  qtyPOLot?: number;
  supplierCode?: string;
  transporterCode?: ItemTransporterCodeValue;
  foreignItemFlag?: boolean;
  setItemFlag?: boolean;
  checkDateExpirationFlag?: boolean;
  daysBeforeShippingDeadline?: number | null;
  setItems?: InternalSetItemDto[];
  hSCode?: string;
  originCountryCode?: string;
  productHSDescription1?: string;
  productHSDescription2?: string;
  updateDateTime?: string;
}

export class InternalCsvExportItemsRequestDto {
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  supplierCode?: string;
  itemTypeCode?: string;
  setItemFlag?: boolean;
}

export type InternalCsvCreateItemsErrorId = 'CSV_001' | 'SYSTEM_001' | 'SYSTEM_002';

export interface InternalCsvCreateItemsErrorDetail {
  itemNo?: string;
  line?: number;
  error: {
    message: string;
    errorId?: InternalCsvCreateItemsErrorId;
  };
}

export interface InternalCsvCreateItemsResponseDto {
  updateCount: number;
  errors: InternalCsvCreateItemsErrorDetail[];
}

export type InternalCsvUpsertItemsErrorId = InternalCsvCreateItemsErrorId;
export type InternalCsvUpsertItemsErrorDetail = InternalCsvCreateItemsErrorDetail;
export type InternalCsvUpsertItemsResponseDto = InternalCsvCreateItemsResponseDto;
