import type { CreateArrivalPlanFormType } from '../form';

/**
 * Request DTO for creating an arrival plan
 */
export interface CreateArrivalPlanItemRequestDto {
  itemNo: string;
  qtyPOOrigin: number;
  lotNo?: string;
  dateExpiration?: string;
  dateShippingDeadline?: string;
  enableMixedSorting: boolean;
  enableBarcodeAttachment: boolean;
  enableQuantityInspection: boolean;
  enableBubbleWrap: boolean;
  enableDoubleBubbleWrap: boolean;
  enablePutInBag: boolean;
  enableFlyerPrinting: boolean;
  enableAdvancePayment: boolean;
  enableBtoBReturn: boolean;
  enableSpecialIncidentalWork: boolean;
  enableCheckExpirationDate: boolean;
  enableRegisterItemSize: boolean;
}

/**
 * Request DTO for creating an arrival plan
 */
export interface CreateArrivalPlanRequestDto {
  dateDelivPromise: string;
  arrivalTransInvNo?: string;
  arrivalTransporterTypeCode: string;
  items: CreateArrivalPlanItemRequestDto[];
}

/**
 * Response DTO for creating an arrival plan
 */
export interface CreateArrivalPlanResponseDto {
  // Add response fields when API is implemented
  success: boolean;
}

/**
 * Converts form data to API request DTO
 */
export const convertCreateArrivalPlanFormToRequest = (
  formData: CreateArrivalPlanFormType,
): CreateArrivalPlanRequestDto => {
  return {
    dateDelivPromise: formData.dateDelivPromise,
    arrivalTransInvNo: formData.arrivalTransInvNo || undefined,
    arrivalTransporterTypeCode: formData.arrivalTransporterTypeCode,
    items: formData.items.map((item) => {
      const dateShippingDeadline = item.dateShippingDeadline?.trim();

      return {
        itemNo: item.itemNo,
        qtyPOOrigin: typeof item.qtyPOOrigin === 'number' ? item.qtyPOOrigin : 0,
        lotNo: item.lotNo || undefined,
        dateExpiration: item.dateExpiration || undefined,
        ...(dateShippingDeadline ? { dateShippingDeadline } : {}),
        enableMixedSorting: item.enableMixedSorting,
        enableBarcodeAttachment: item.enableBarcodeAttachment,
        enableQuantityInspection: item.enableQuantityInspection,
        enableBubbleWrap: item.enableBubbleWrap,
        enableDoubleBubbleWrap: item.enableDoubleBubbleWrap,
        enablePutInBag: item.enablePutInBag,
        enableFlyerPrinting: item.enableFlyerPrinting,
        enableAdvancePayment: item.enableAdvancePayment,
        enableBtoBReturn: item.enableBtoBReturn,
        enableSpecialIncidentalWork: item.enableSpecialIncidentalWork,
        enableCheckExpirationDate: item.enableCheckExpirationDate,
        enableRegisterItemSize: item.enableRegisterItemSize,
      };
    }),
  };
};
