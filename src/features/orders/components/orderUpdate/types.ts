import type {
  Control,
  UseFormClearErrors,
  UseFormSetError,
  UseFormSetValue,
} from 'react-hook-form';
import type { UpdateOrderFormType } from '../../form/order-update-form';

export interface OrderUpdateSectionProps {
  control: Control<UpdateOrderFormType>;
  isReadOnly?: boolean;
}

export interface OrderUpdateCustomerSectionProps {
  control: Control<UpdateOrderFormType>;
  onCopyToOrderer: () => void;
  setValue: UseFormSetValue<UpdateOrderFormType>;
  setError: UseFormSetError<UpdateOrderFormType>;
  clearErrors: UseFormClearErrors<UpdateOrderFormType>;
  isReadOnly?: boolean;
}

export interface OrderUpdateShippingSectionProps {
  control: Control<UpdateOrderFormType>;
  setValue: UseFormSetValue<UpdateOrderFormType>;
  isReadOnly?: boolean;
  hideWrapping?: boolean;
}
