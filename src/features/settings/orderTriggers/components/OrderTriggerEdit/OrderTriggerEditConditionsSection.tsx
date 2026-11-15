import type React from 'react';
import type { Control, UseFormSetValue } from 'react-hook-form';
import type { InternalTriggerConditionMasterDto, InternalTriggerSubjectDto } from '../../dto';
import type { OrderTriggerEditFormType } from '../../form';
import OrderTriggerConditionsSection from '../OrderTriggerConditionsSection';

interface OrderTriggerEditConditionsSectionProps {
  control: Control<OrderTriggerEditFormType>;
  setValue: UseFormSetValue<OrderTriggerEditFormType>;
  conditions: InternalTriggerConditionMasterDto[];
  subjects: InternalTriggerSubjectDto[];
}

const OrderTriggerEditConditionsSection: React.FC<OrderTriggerEditConditionsSectionProps> = (
  props,
) => {
  return <OrderTriggerConditionsSection {...props} />;
};

export default OrderTriggerEditConditionsSection;
