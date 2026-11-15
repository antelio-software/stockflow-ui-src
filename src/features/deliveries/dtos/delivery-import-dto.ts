export interface InternalDeliveryCsvImportErrorDetail {
  rowNo?: number | null;
  error?: {
    message?: string | null;
    code?: string | null;
    type?: string | null;
  } | null;
}

export interface InternalDeliveryCsvImportResponseDto {
  batchNo?: string | null;
  createCount?: number | null;
  errors?: InternalDeliveryCsvImportErrorDetail[] | null;
}
