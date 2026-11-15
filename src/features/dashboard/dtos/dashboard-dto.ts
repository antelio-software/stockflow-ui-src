export interface TransactionSummaryResponseDto {
  qtyOrderWaitConfirm: number;
  qtyOrderShipHold: number;
  qtyOrderBundle: number;
  amtSite: number;
  qtySite: number;
  qtyExpectedArrival: number;
  qtyArrived: number;
  countExpectedShipping: number;
  countShippedToday: number;
}

export interface InternalGetHubSpotNewsResponseDto {
  title: string;
  url: string;
}
