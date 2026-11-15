export interface InternalGetOrderTriggersRequestDto {
  offset: number;
  limit: number;
  custShopCode?: string;
}

export interface InternalGetOrderTriggersResponseDto {
  triggers: InternalOrderTriggerDto[];
  totalCount: number;
}

export interface InternalOrderTriggerDto {
  enabled: boolean;
  ecOrderTriggerId: number;
  ecSiteCode: string;
  ecSiteName: string;
  custShopCode: string;
  custShopName: string;
  triggerName: string;
  enableStartDate?: string | null;
  enableEndDate?: string | null;
}

export interface InternalUpdateOrderTriggerEnabledRequestDto {
  enabled: boolean;
}

export interface InternalDeleteOrderTriggersRequestDto {
  ecOrderTriggerIds: number[];
}

export interface InternalDeleteOrderTriggerResponseDto {
  ecOrderTriggerId: number;
  deleted: boolean;
}

export interface InternalTriggerConditionDto {
  subjectNameSys: string;
  compareValue: string;
  conditionNameSys: string;
}

export interface InternalTriggerActionDto {
  actionNameSys: string;
  updateValue: string;
}

// Master data types
export interface InternalTriggerConditionMasterDto {
  comparisonNameSys: string;
  comparisonName: string;
}

export interface InternalCreateOrderTriggerRequestDto {
  enabled: boolean;
  custShopCode: string;
  triggerName: string;
  triggerComparisonConcatTypeCode: string;
  enableStartDate?: string | null;
  enableEndDate?: string | null;
  triggerConditions: InternalTriggerConditionDto[];
  triggerActions: InternalTriggerActionDto[];
}

export interface InternalOrderTriggerDetailDto extends InternalOrderTriggerDto {
  triggerComparisonConcatTypeCode?: string;
  triggerConditions?: InternalTriggerConditionDto[];
  triggerActions?: InternalTriggerActionDto[];
}

export interface InternalUpdateOrderTriggerRequestDto {
  enabled: boolean;
  custShopCode: string;
  triggerName: string;
  triggerComparisonConcatTypeCode: string;
  enableStartDate?: string | null;
  enableEndDate?: string | null;
  triggerConditions: InternalTriggerConditionDto[];
  triggerActions: InternalTriggerActionDto[];
}

export interface InternalTriggerConditionConcatTypeDto {
  triggerComparisonConcatTypeCode: string;
  triggerComparisonConcatTypeName: string;
}

export interface InternalTriggerConditionMasterDto {
  comparisonNameSys: string;
  comparisonName: string;
}

export interface InternalTriggerSubjectDto {
  subjectNameSys: string;
  subjectName: string;
}

export interface InternalTriggerActionMasterDto {
  actionNameSys: string;
  actionName: string;
}
