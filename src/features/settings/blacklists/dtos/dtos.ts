export type BlacklistDataName = 'Name' | 'Address' | 'Phone' | 'EMail';

export interface InternalGetBlacklistRequestDto {
  offset?: number;
  limit?: number;
  dataName?: BlacklistDataName;
  data?: string;
}

export interface InternalCreateBlacklistRequestDto {
  name: string;
  address: string;
  phone: string;
  eMail: string;
}

export type InternalCreateBlacklistErrorId = 'COMMON_001';

export interface InternalCreateBlacklistErrorResponseDto {
  message: string;
  errorId?: InternalCreateBlacklistErrorId;
  errors?: unknown;
}

export interface InternalBlacklistRowDto {
  blacklistId: string;
  dataName: BlacklistDataName;
  data: string;
}

export interface InternalBlacklistResponseDto {
  blacklist: InternalBlacklistRowDto[];
  totalCount: number;
}

export interface InternalExportBlacklistRequestDto {
  dataName?: BlacklistDataName;
  data?: string;
}

export interface InternalDeleteBlacklistItemDto {
  blacklistId: string;
  dataName: BlacklistDataName;
}

export interface InternalDeleteBlacklistRequestDto {
  blacklist: InternalDeleteBlacklistItemDto[];
}

export interface InternalDeleteBlacklistResponseErrorDto {
  message?: string;
  type?: string;
  code?: string;
  errorId?: string;
}

export interface InternalDeleteBlacklistResponseItemDto extends InternalDeleteBlacklistItemDto {
  data?: string;
  deleted: boolean;
  error?: InternalDeleteBlacklistResponseErrorDto;
}

export type InternalDeleteBlacklistResponseDto = InternalDeleteBlacklistResponseItemDto[];

export interface InternalImportBlacklistErrorDetail {
  rowNo?: number | null;
  error?: {
    message?: string | null;
    code?: string | null;
    type?: string | null;
  } | null;
}

export interface InternalImportBlacklistResponseDto {
  createCount: number;
  errors: InternalImportBlacklistErrorDetail[];
}
