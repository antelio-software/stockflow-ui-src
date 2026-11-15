import { WH_TASK_NAME_TO_ENABLE_FIELD_MAP } from '../../../shared/constants/const';
import type { UpdateArrivalPlanFormType } from '../form';
import type { ItemPOPlanDto } from './arrival-plan-dto';

/**
 * Request DTO for updating an arrival plan
 */
export interface UpdateArrivalPlanRequestDto {
  itemNo: string;
  dateDelivPromise: string;
  arrivalTransInvNo?: string;
  arrivalTransporterTypeCode: string;
  qtyPOOrigin: number;
  lotNo?: string;
  dateExpiration?: string;
  dateShippingDeadline?: string;
  enableMixedSorting: boolean;
  enableBarcodeAttachment: boolean;
  enableQuantityInspection: boolean;
  enableBubbleWrap: boolean;
  enableDoubleBubbleWrap: boolean;
  enableFlyerPrinting: boolean;
  enablePutInBag: boolean;
  enableAdvancePayment: boolean;
  enableBtoBReturn: boolean;
  enableSpecialIncidentalWork: boolean;
  enableCheckExpirationDate: boolean;
  enableRegisterItemSize: boolean;
  updateDateTime?: string;
}

/**
 * Response DTO for updating an arrival plan
 */
export interface UpdateArrivalPlanResponseDto {
  success: boolean;
}

/**
 * Converts whTaskNames array (API response values) to enable boolean fields.
 * Uses WH_TASK_NAME_TO_ENABLE_FIELD_MAP so mapping does not depend on i18n load timing.
 */
export const convertWhTaskNamesToEnableFields = (
  whTaskNames: string[],
): Partial<Record<keyof UpdateArrivalPlanRequestDto, boolean>> => {
  const result: Partial<Record<keyof UpdateArrivalPlanRequestDto, boolean>> = {
    enableMixedSorting: false,
    enableBarcodeAttachment: false,
    enableQuantityInspection: false,
    enableBubbleWrap: false,
    enableDoubleBubbleWrap: false,
    enablePutInBag: false,
    enableFlyerPrinting: false,
    enableAdvancePayment: false,
    enableBtoBReturn: false,
    enableSpecialIncidentalWork: false,
    enableCheckExpirationDate: false,
    enableRegisterItemSize: false,
  };

  for (const taskName of whTaskNames) {
    const key = taskName.trim();
    const fieldName = WH_TASK_NAME_TO_ENABLE_FIELD_MAP[key] as
      | keyof UpdateArrivalPlanRequestDto
      | undefined;
    if (fieldName?.startsWith('enable')) {
      result[fieldName as keyof typeof result] = true;
    }
  }

  return result;
};

/**
 * Returns enable fields from plan: use direct enable* flags when present, else derive from whTaskName.
 */
export const getEnableFieldsFromPlan = (
  plan: ItemPOPlanDto,
): Partial<Record<keyof UpdateArrivalPlanRequestDto, boolean>> => {
  const hasDirectFlags =
    typeof plan.enableMixedSorting === 'boolean' ||
    typeof plan.enableBarcodeAttachment === 'boolean';
  if (hasDirectFlags) {
    return {
      enableMixedSorting: plan.enableMixedSorting ?? false,
      enableBarcodeAttachment: plan.enableBarcodeAttachment ?? false,
      enableQuantityInspection: plan.enableQuantityInspection ?? false,
      enableBubbleWrap: plan.enableBubbleWrap ?? false,
      enableDoubleBubbleWrap: plan.enableDoubleBubbleWrap ?? false,
      enablePutInBag: plan.enablePutInBag ?? false,
      enableFlyerPrinting: plan.enableFlyerPrinting ?? false,
      enableAdvancePayment: plan.enableAdvancePayment ?? false,
      enableBtoBReturn: plan.enableBtoBReturn ?? false,
      enableSpecialIncidentalWork: plan.enableSpecialIncidentalWork ?? false,
      enableCheckExpirationDate: plan.enableCheckExpirationDate ?? false,
      enableRegisterItemSize: plan.enableRegisterItemSize ?? false,
    };
  }
  return convertWhTaskNamesToEnableFields(plan.whTaskName ?? []);
};

/**
 * Converts ItemPOPlanDto to UpdateArrivalPlanFormType
 */
export const convertItemPOPlanDtoToUpdateForm = (
  plan: ItemPOPlanDto,
  arrivalTransporterTypeCode: string, // Need to get code from name
): UpdateArrivalPlanFormType => {
  const enableFields = getEnableFieldsFromPlan(plan);

  return {
    dateDelivPromise: plan.dateDelivPromise || '',
    arrivalTransInvNo: plan.arrivalTransInvNo ?? '',
    arrivalTransporterTypeCode,
    item: {
      itemNo: plan.itemNo || '',
      itemName: plan.itemName || '',
      idManageFlag: false,
      qtyPOOrigin: plan.qtyPOOrigin || 0,
      lotNo: plan.lotNo || '',
      packageId: plan.packingID ?? '',
      dateExpiration: plan.dateExpiration ?? '',
      dateShippingDeadline: plan.dateShippingDeadline ?? '',
      enableMixedSorting: enableFields.enableMixedSorting ?? false,
      enableBarcodeAttachment: enableFields.enableBarcodeAttachment ?? false,
      enableQuantityInspection: enableFields.enableQuantityInspection ?? false,
      enableBubbleWrap: enableFields.enableBubbleWrap ?? false,
      enableDoubleBubbleWrap: enableFields.enableDoubleBubbleWrap ?? false,
      enablePutInBag: enableFields.enablePutInBag ?? false,
      enableFlyerPrinting: enableFields.enableFlyerPrinting ?? false,
      enableAdvancePayment: enableFields.enableAdvancePayment ?? false,
      enableBtoBReturn: enableFields.enableBtoBReturn ?? false,
      enableSpecialIncidentalWork: enableFields.enableSpecialIncidentalWork ?? false,
      enableCheckExpirationDate: enableFields.enableCheckExpirationDate ?? false,
      enableRegisterItemSize: enableFields.enableRegisterItemSize ?? false,
    },
  };
};

/**
 * Converts form data to API request DTO
 */
export const convertUpdateArrivalPlanFormToRequest = (
  formData: UpdateArrivalPlanFormType,
  updateDateTime?: string,
): UpdateArrivalPlanRequestDto => {
  const dateShippingDeadline = formData.item.dateShippingDeadline?.trim();

  return {
    itemNo: formData.item.itemNo,
    dateDelivPromise: formData.dateDelivPromise,
    arrivalTransInvNo: formData.arrivalTransInvNo || undefined,
    arrivalTransporterTypeCode: formData.arrivalTransporterTypeCode,
    qtyPOOrigin: typeof formData.item.qtyPOOrigin === 'number' ? formData.item.qtyPOOrigin : 0,
    lotNo: formData.item.lotNo || undefined,
    dateExpiration: formData.item.dateExpiration || undefined,
    ...(dateShippingDeadline ? { dateShippingDeadline } : {}),
    enableMixedSorting: formData.item.enableMixedSorting,
    enableBarcodeAttachment: formData.item.enableBarcodeAttachment,
    enableQuantityInspection: formData.item.enableQuantityInspection,
    enableBubbleWrap: formData.item.enableBubbleWrap,
    enableDoubleBubbleWrap: formData.item.enableDoubleBubbleWrap,
    enablePutInBag: formData.item.enablePutInBag,
    enableFlyerPrinting: formData.item.enableFlyerPrinting,
    enableAdvancePayment: formData.item.enableAdvancePayment,
    enableBtoBReturn: formData.item.enableBtoBReturn,
    enableSpecialIncidentalWork: formData.item.enableSpecialIncidentalWork,
    enableCheckExpirationDate: formData.item.enableCheckExpirationDate,
    enableRegisterItemSize: formData.item.enableRegisterItemSize,
    updateDateTime,
  };
};
