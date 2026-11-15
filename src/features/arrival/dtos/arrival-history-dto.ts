import type { ItemPOInboundDto, ItemPOPlanDto } from './arrival-plan-dto';

export interface ItemPOArrivalDto {
  poStateCode: string;
  itemPONo: string;
  dateDelivFinish: string;
  lotNo: string;
  salesPageURL: string;
  itemNo: string;
  gtinCode: string;
  itemName: string;
  qtyPO: number;
  qtyPOOrigin: number;
  packingID: string;
  siteName: string;
}

/** History list API returns full item shape (same as GET /item-po/inbound); detail page uses all fields */
export interface InternalGetArrivalHistoryResponseDto {
  itemPOArrivals: ItemPOInboundDto[];
  totalCount: number;
}

export function convertArrivalToPlanLike(arrival: ItemPOInboundDto): ItemPOPlanDto {
  const n = (v: string | null | undefined): string => v ?? '';
  const num = (v: number | null | undefined): number => v ?? 0;
  return {
    poStateCode: arrival.poStateCode,
    itemPONo: arrival.itemPONo,
    dateDelivPromise: arrival.dateDelivPromise ?? arrival.dateDelivFinish ?? '',
    arrivalTransInvNo: arrival.arrivalTransInvNo ?? '',
    dateExpiration: arrival.dateExpiration ?? undefined,
    dateShippingDeadline: arrival.dateShippingDeadline ?? undefined,
    lotNo: n(arrival.lotNo as string | null | undefined),
    salesPageURL: n(arrival.salesPageURL),
    itemNo: n(arrival.itemNo),
    gtinCode: n(arrival.gtinCode),
    itemName: n(arrival.itemName),
    qtyPOOrigin: num(arrival.qtyPOOrigin),
    packingID: arrival.packingID ?? '',
    enableMixedSorting: arrival.enableMixedSorting ?? false,
    enableBarcodeAttachment: arrival.enableBarcodeAttachment ?? false,
    enableQuantityInspection: arrival.enableQuantityInspection ?? false,
    enableBubbleWrap: arrival.enableBubbleWrap ?? false,
    enableDoubleBubbleWrap: arrival.enableDoubleBubbleWrap ?? false,
    enablePutInBag: arrival.enablePutInBag ?? false,
    enableFlyerPrinting: arrival.enableFlyerPrinting ?? false,
    enableAdvancePayment: arrival.enableAdvancePayment ?? false,
    enableBtoBReturn: arrival.enableBtoBReturn ?? false,
    enableSpecialIncidentalWork: arrival.enableSpecialIncidentalWork ?? false,
    enableCheckExpirationDate: arrival.enableCheckExpirationDate ?? false,
    enableRegisterItemSize: arrival.enableRegisterItemSize ?? false,
    siteCode: arrival.siteCode,
    siteName: n(arrival.siteName),
    arrivalTransporterTypeName: n(arrival.arrivalTransporterTypeName),
    updateDateTime: n(arrival.updateDateTime),
  };
}

export interface InternalCsvExportArrivalHistoryRequestDto {
  itemPONo?: string;
  dateDelivFinishFrom?: string;
  dateDelivFinishTo?: string;
  showCancelPOFlag?: boolean;
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  packingID?: string;
  exportFormatId: string;
}
