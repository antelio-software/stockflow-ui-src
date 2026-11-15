import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { hasAtLeastOneValidAddLine } from './addLineUtils';
import { isUpdateValueNotRequiredAction } from './constants/actionRules';

export interface SearchOrderTriggersConditionFormType {
  custShopCode?: string;
}

export interface OrderTriggerConditionFormType {
  subjectNameSys: string;
  compareValue: string;
  conditionNameSys: string;
}

export interface OrderTriggerActionFormType {
  actionNameSys: string;
  updateValue: string;
}

export interface OrderTriggerEditFormType {
  enabled: boolean;
  custShopCode: string;
  triggerName: string;
  triggerComparisonConcatTypeCode: string;
  enableEffectivePeriod: boolean;
  enableStartDate?: string | null;
  enableEndDate?: string | null;
  triggerConditions: OrderTriggerConditionFormType[];
  triggerActions: OrderTriggerActionFormType[];
}

export const orderTriggerConditionSchema = (t: TFunction) => {
  const compareValueNotRequiredComparison = new Set(['stringNotEmpty']);

  const isCompareValueNotRequired = (conditionNameSys?: string) => {
    const normalized = (conditionNameSys ?? '').toLowerCase();
    if (compareValueNotRequiredComparison.has(conditionNameSys ?? '')) {
      return true;
    }
    return normalized.includes('null') || normalized.includes('empty');
  };

  return yup.object({
    subjectNameSys: yup
      .string()
      .required(t('setting.order-triggers:form.conditions.condition.subject.validation.required')),
    compareValue: yup
      .string()
      .when(['subjectNameSys', 'conditionNameSys'], ([subjectNameSys, conditionNameSys], schema) =>
        subjectNameSys === 'addressError' || isCompareValueNotRequired(conditionNameSys)
          ? schema.optional()
          : schema.required(
              t('setting.order-triggers:form.conditions.condition.value.validation.required'),
            ),
      ),
    conditionNameSys: yup
      .string()
      .required(
        t('setting.order-triggers:form.conditions.condition.condition.validation.required'),
      ),
  });
};

export const orderTriggerActionSchema = (t: TFunction) => {
  return yup.object({
    actionNameSys: yup
      .string()
      .required(t('setting.order-triggers:form.actions.action.validation.required')),
    updateValue: yup
      .string()
      .test(
        'update-value-required-by-action',
        t('setting.order-triggers:form.actions.action.validation.updateValueRequired'),
        function validateUpdateValueRequired(updateValue) {
          const parent = this.parent as { actionNameSys?: string };
          const actionNameSys = parent.actionNameSys ?? '';
          if (!actionNameSys) return true;
          if (actionNameSys === 'AddLine') return true;
          if (isUpdateValueNotRequiredAction(actionNameSys)) return true;
          return (updateValue ?? '').trim() !== '';
        },
      )
      .test(
        'add-line-has-valid-detail',
        t('setting.order-triggers:form.actions.action.validation.addLineRequired'),
        function validateAddLine(updateValue) {
          const parent = this.parent as { actionNameSys?: string };
          if (parent.actionNameSys !== 'AddLine') return true;
          return hasAtLeastOneValidAddLine(updateValue);
        },
      )
      .optional(),
  });
};

export const orderTriggerEditSchema = (t: TFunction) => {
  return yup.object({
    enabled: yup.boolean().required(),
    custShopCode: yup
      .string()
      .required(t('setting.order-triggers:form.basicInfo.custShopCode.validation.required')),
    triggerName: yup
      .string()
      .required(t('setting.order-triggers:form.basicInfo.triggerName.validation.required'))
      .max(60, t('setting.order-triggers:form.basicInfo.triggerName.validation.maxLength')),
    triggerComparisonConcatTypeCode: yup
      .string()
      .required(
        t(
          'setting.order-triggers:form.basicInfo.triggerComparisonConcatTypeCode.validation.required',
        ),
      ),
    enableEffectivePeriod: yup.boolean().required(),
    enableStartDate: yup.string().nullable().optional(),
    enableEndDate: yup.string().nullable().optional(),
    triggerConditions: yup
      .array()
      .of(orderTriggerConditionSchema(t))
      .min(1, t('setting.order-triggers:form.conditions.validation.min'))
      .required(),
    triggerActions: yup
      .array()
      .of(orderTriggerActionSchema(t))
      .min(1, t('setting.order-triggers:form.actions.validation.min'))
      .required(),
  });
};

export const defaultOrderTriggerEditFormValues: OrderTriggerEditFormType = {
  enabled: true,
  custShopCode: '',
  triggerName: '',
  triggerComparisonConcatTypeCode: '',
  enableEffectivePeriod: false,
  enableStartDate: null,
  enableEndDate: null,
  triggerConditions: [],
  triggerActions: [],
};
