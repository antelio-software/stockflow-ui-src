/**
 * Error detail for arrival CSV import
 */
export interface InternalCsvCreateArrivalErrorDetail {
  line?: number;
  error: {
    message: string;
  };
}

/**
 * Response DTO for arrival CSV import
 */
export interface InternalCsvCreateArrivalResponseDto {
  createCount: number;
  errors: InternalCsvCreateArrivalErrorDetail[];
}
