export type ExportFormatType =
  | 'Order'
  | 'ItemPO'
  | 'Inventory'
  | 'InventoryHistory'
  | 'DeliveryInstruction';

export const EXPORT_FORMAT_TYPES = [
  'Order',
  'ItemPO',
  'Inventory',
  'DeliveryInstruction',
] as const satisfies readonly ExportFormatType[];

export interface InternalExportSettingDto {
  exportFormatID: string;
  exportFormatType: ExportFormatType;
  exportFormatName: string;
  characterEncoding: string;
  csvSeparateType: string;
  systemMemo?: string | null;
}

export type ExportSettingDto = InternalExportSettingDto;

export interface InternalExportFormatSetDto {
  layoutOrder: number;
  csvColumnName: string;
  dbColumnName: string;
  fixedValue?: string | null;
}

export interface InternalExportSettingDetailDto {
  exportFormatID: string;
  exportFormatType: ExportFormatType;
  exportFormatName: string;
  systemMemo?: string | null;
  characterEncoding: 'utf-8' | 'utf-16';
  csvSeparateType: 'c' | 't';
  formatSet: InternalExportFormatSetDto[];
}

export interface InternalGetExportSettingsRequestDto {
  offset?: number;
  limit?: number;
}

export interface InternalGetExportSettingsResponseDto {
  exportSettings: InternalExportSettingDto[];
  totalCount: number;
}

export interface InternalDeleteExportSettingsRequestDto {
  exportFormatIDs: string[];
}

export interface InternalDeleteExportSettingsResultDto {
  exportFormatID: string;
  deleted: boolean;
  error?: {
    message: string;
    errorId?: string;
  };
  errors?: unknown;
}

export type InternalDeleteExportSettingsResponseDto = InternalDeleteExportSettingsResultDto[];

export interface InternalCreateExportSettingRequestDto {
  exportFormatType: ExportFormatType;
  exportFormatName: string;
  systemMemo?: string | null;
  characterEncoding: 'utf-8' | 'utf-16';
  csvSeparateType: 'c' | 't';
  formatSet: InternalExportFormatSetDto[];
}

export type InternalCreateExportSettingResponseDto = undefined;

export type InternalUpdateExportSettingRequestDto = InternalCreateExportSettingRequestDto;

export type InternalUpdateExportSettingResponseDto = undefined;
