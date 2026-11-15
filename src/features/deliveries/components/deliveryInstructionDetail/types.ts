import type { Control, UseFormSetValue } from 'react-hook-form';
import type { DeliveryInstructionDetailFormType } from '../../form/delivery-instruction-detail-form';

export interface DeliveryInstructionDetailSectionProps {
  control: Control<DeliveryInstructionDetailFormType>;
  isReadOnly?: boolean;
  setValue?: UseFormSetValue<DeliveryInstructionDetailFormType>;
}

export interface DeliveryInstructionDetailCustomerSectionProps {
  control: Control<DeliveryInstructionDetailFormType>;
  onCopyToOrderer: () => void;
  setValue: UseFormSetValue<DeliveryInstructionDetailFormType>;
  setError: (
    name: keyof DeliveryInstructionDetailFormType,
    error: { type: string; message: string },
  ) => void;
  clearErrors: (name?: keyof DeliveryInstructionDetailFormType) => void;
  paymentMethodCode?: string;
  transporterCode?: string;
  isReadOnly?: boolean;
}

export interface DeliveryInstructionDetailShippingSectionProps {
  control: Control<DeliveryInstructionDetailFormType>;
  setValue: UseFormSetValue<DeliveryInstructionDetailFormType>;
  initialTransporterCode?: string;
  initialDeliveryTimeCode?: string;
  isReadOnly?: boolean;
}
