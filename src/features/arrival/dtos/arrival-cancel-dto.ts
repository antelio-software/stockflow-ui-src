export interface CancelArrivalPlanRequestDto {
  itemPONos: string[];
}

export interface CancelArrivalPlanResponseItem {
  itemPONo: string;
  canceled: boolean;
}

export type CancelArrivalPlanResponseDto = CancelArrivalPlanResponseItem[];
