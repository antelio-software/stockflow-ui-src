import type { Control, UseFormSetValue } from 'react-hook-form';
import type { UpdateOrderFormType } from '../../form/order-update-form';

export interface OrderShippedSectionProps {
  control: Control<UpdateOrderFormType>;
  setValue?: UseFormSetValue<UpdateOrderFormType>;
  isReadOnly?: boolean;
}

export interface OrderShippedCustomerSectionProps {
  control: Control<UpdateOrderFormType>;
  onCopyToOrderer: () => void;
  setValue: UseFormSetValue<UpdateOrderFormType>;
  isReadOnly?: boolean;
}

export interface OrderShippedShippingSectionProps {
  control: Control<UpdateOrderFormType>;
  setValue: UseFormSetValue<UpdateOrderFormType>;
  isReadOnly?: boolean;
}
