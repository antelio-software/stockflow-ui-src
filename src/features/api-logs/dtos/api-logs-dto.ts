import type { ApiLogResponseDto } from '../types';

export interface GetApiLogsRequestDto {
  offset?: number;
  limit?: number;
}

export interface GetApiLogsResponseDto {
  logs: ApiLogResponseDto[];
  totalCount: number;
}
