import { filterDetailLineUpdateValue } from './addLineUtils';
import type {
  InternalCreateOrderTriggerRequestDto,
  InternalOrderTriggerDetailDto,
  InternalTriggerActionDto,
  InternalTriggerConditionDto,
} from './dto';
import type { OrderTriggerActionFormType, OrderTriggerEditFormType } from './form';

const mapTriggerConditions = (triggerConditions: InternalTriggerConditionDto[]) =>
  triggerConditions.map((condition) => ({
    subjectNameSys: condition.subjectNameSys,
    compareValue: condition.compareValue,
    conditionNameSys: condition.conditionNameSys,
  }));

const mapTriggerActions = (triggerActions: InternalTriggerActionDto[]) =>
  triggerActions.map((action) => ({
    actionNameSys: action.actionNameSys,
    updateValue: action.updateValue,
  }));

const mapTriggerActionsForRequest = (triggerActions: OrderTriggerActionFormType[]) =>
  triggerActions.map((action) => ({
    ...(() => {
      return {
        actionNameSys: action.actionNameSys,
        updateValue:
          action.actionNameSys === 'AddLine'
            ? filterDetailLineUpdateValue(action.updateValue)
            : action.updateValue,
      };
    })(),
  }));

export const toOrderTriggerRequestDto = (
  formData: OrderTriggerEditFormType,
): InternalCreateOrderTriggerRequestDto => ({
  enabled: formData.enabled,
  custShopCode: formData.custShopCode,
  triggerName: formData.triggerName,
  triggerComparisonConcatTypeCode: formData.triggerComparisonConcatTypeCode,
  enableStartDate: formData.enableEffectivePeriod ? (formData.enableStartDate ?? null) : null,
  enableEndDate: formData.enableEffectivePeriod ? (formData.enableEndDate ?? null) : null,
  triggerConditions: mapTriggerConditions(formData.triggerConditions),
  triggerActions: mapTriggerActionsForRequest(formData.triggerActions),
});

export const toOrderTriggerFormValues = (
  detail: InternalOrderTriggerDetailDto,
): OrderTriggerEditFormType => ({
  enabled: detail.enabled,
  custShopCode: detail.custShopCode,
  triggerName: detail.triggerName,
  triggerComparisonConcatTypeCode: detail.triggerComparisonConcatTypeCode ?? '',
  enableEffectivePeriod: Boolean(detail.enableStartDate || detail.enableEndDate),
  enableStartDate: detail.enableStartDate ?? null,
  enableEndDate: detail.enableEndDate ?? null,
  triggerConditions: mapTriggerConditions(detail.triggerConditions ?? []),
  triggerActions: mapTriggerActions(detail.triggerActions ?? []),
});

export const toDuplicateOrderTriggerRequestDto = (
  detail: InternalOrderTriggerDetailDto,
): InternalCreateOrderTriggerRequestDto => ({
  enabled: detail.enabled,
  custShopCode: detail.custShopCode,
  triggerName: `${detail.triggerName} (copy)`,
  triggerComparisonConcatTypeCode: detail.triggerComparisonConcatTypeCode ?? '',
  enableStartDate: detail.enableStartDate ?? null,
  enableEndDate: detail.enableEndDate ?? null,
  triggerConditions: mapTriggerConditions(detail.triggerConditions ?? []),
  triggerActions: mapTriggerActions(detail.triggerActions ?? []),
});
