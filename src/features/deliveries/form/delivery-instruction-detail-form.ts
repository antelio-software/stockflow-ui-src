import { convertOrderDetailToForm } from '../../orders/dtos/ec-order-update-dto';
import type { InternalGetECOrderDetailResponseDto } from '../../orders/dtos/ec-order-update-dto';
import type { UpdateOrderFormType } from '../../orders/form/order-update-form';
import { defaultUpdateOrderFormValues } from '../../orders/form/order-update-form';

export type DeliveryInstructionDetailFormType = UpdateOrderFormType;

export const defaultDeliveryInstructionDetailFormValues: DeliveryInstructionDetailFormType =
  defaultUpdateOrderFormValues;

export const convertDeliveryInstructionDetailResponseToForm = (
  dto: InternalGetECOrderDetailResponseDto,
): DeliveryInstructionDetailFormType => {
  return convertOrderDetailToForm(dto);
};
