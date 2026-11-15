export interface InternalGetImportSettingsRequestDto {
  offset?: number;
  limit?: number;
}

export interface InternalGetImportSettingsResponseDto {
  importSettings: InternalImportSettingDto[];
  totalCount: number;
}

export interface InternalImportSettingDto {
  custShopCode: string;
  custShopName: string;
  ecSiteCode: string;
  ecSiteName: string;
  importFormatID: string;
  importFormatname: string;
  csvSeparateType: string; // 'c' for comma, 't' for tab
  headerColumnTextFlag: boolean;
  sameSKUImportFlag: boolean;
  systemMemo?: string | null;
}

export interface InternalImportSettingDetailDto extends InternalImportSettingDto {
  formatSet: InternalFormatSetDto[];
  csvHeaderColumns: InternalCsvColumnDto[];
}

export interface InternalFormatSetDto {
  layoutOrder: number;
  dbColumnName: string;
  csvColumnIndex?: number;
  csvColumnName?: string;
  fixedValue?: string;
  joinPreviousFieldFlag?: boolean;
  joinText?: string;
}

export interface InternalCsvColumnDto {
  csvColumnIndex: number;
  csvColumnName: string;
}

export interface InternalDeleteImportSettingsRequestDto {
  importFormatIDs: string[];
}

export interface InternalCreateImportSettingRequestDto {
  custShopCode: string;
  importFormatname: string;
  systemMemo?: string | null;
  csvSeparateType: 'c' | 't'; // 'c' for comma, 't' for tab
  headerColumnTextFlag: boolean;
  sameSKUImportFlag: boolean;
  csvHeaderColumns: InternalParseFileHeaderColumnDto[];
  formatSet: InternalCreateFormatSetDto[];
}

export interface InternalCreateFormatSetDto {
  dbColumnName: string;
  csvColumnIndex?: number;
  csvColumnName?: string;
  fixedValue?: string;
  joinPreviousFieldFlag?: boolean;
  joinText?: string;
}

export interface InternalUpdateImportSettingRequestDto {
  custShopCode: string;
  importFormatname: string;
  systemMemo?: string | null;
  csvSeparateType: 'c' | 't'; // 'c' for comma, 't' for tab
  headerColumnTextFlag: boolean;
  sameSKUImportFlag: boolean;
  csvHeaderColumns: InternalParseFileHeaderColumnDto[];
  formatSet: InternalCreateFormatSetDto[];
}

export interface InternalParseFileHeaderRequestDto {
  characterEncoding: string;
  importFile: File;
  csvSeparateType: 'c' | 't';
}

export interface InternalParseFileHeaderColumnDto {
  csvColumnIndex: number;
  csvColumnName: string;
}

export type InternalParseFileHeaderResponseDto = InternalParseFileHeaderColumnDto[];
