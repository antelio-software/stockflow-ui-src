import type React from 'react';
import type { Control, UseFormSetValue } from 'react-hook-form';
import type { InternalTriggerActionMasterDto } from '../../dto';
import type { OrderTriggerEditFormType } from '../../form';
import OrderTriggerActionsSection from '../OrderTriggerActionsSection';

interface OrderTriggerCreateActionsSectionProps {
  control: Control<OrderTriggerEditFormType>;
  setValue: UseFormSetValue<OrderTriggerEditFormType>;
  actions: InternalTriggerActionMasterDto[];
}

const OrderTriggerCreateActionsSection: React.FC<OrderTriggerCreateActionsSectionProps> = (
  props,
) => {
  return <OrderTriggerActionsSection {...props} />;
};

export default OrderTriggerCreateActionsSection;
