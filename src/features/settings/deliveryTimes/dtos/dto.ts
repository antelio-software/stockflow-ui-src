export interface InternalGetDeliveryTimeResponseDto {
  transporterCode: string;
  transporterName?: string | null;
  deliveryTimeCode: string;
  deliveryTimeName: string;
}

export interface DeliveryTimeMasterResponseItemDto {
  code: string;
  name?: string | null;
}

export interface InternalGetDeliveryTimeExchangesRequestDto {
  offset?: number;
  limit?: number;
}

export interface InternalDeliveryTimeExchangeDto {
  custShopCode: string;
  custShopName: string;
  ecSiteCode: string;
  ecSiteName: string;
  transporterCode: string;
  transporterName: string;
  deliveryTimeNameFrom: string;
  deliveryTimeCodeTo: string;
  deliveryTimeNameTo: string;
}

export interface InternalGetDeliveryTimeExchangesResponseDto {
  deliveryTimes: InternalDeliveryTimeExchangeDto[];
  totalCount: number;
}

export interface CommonDeliveryTimeItemDto {
  ecSiteName: string;
  transporterName: string;
  deliveryTimeNameFrom: string;
  deliveryTimeNameTo: string;
}

export type InternalGetCommonDeliveryTimesResponseDto = CommonDeliveryTimeItemDto[];

export type DeliveryTimeExchangeListRow =
  | InternalDeliveryTimeExchangeDto
  | (CommonDeliveryTimeItemDto & { isCommonData: true });

export interface InternalDeleteDeliveryTimeExchangesRequestDto {
  deliveryTimeExchanges: Array<{
    custShopCode: string;
    transporterCode: string;
    deliveryTimeNameFrom: string;
  }>;
}

export interface InternalCreateDeliveryTimeExchangesRequestDto {
  custShopCode: string;
  transporterCode: string;
  deliveryTimeNameFrom: string;
  deliveryTimeCodeTo: string;
}

export type InternalCreateDeliveryTimeExchangesResponseDto = undefined;

export interface InternalDeleteDeliveryTimeExchangesResponseItemDto {
  custShopCode: string;
  transporterCode: string;
  deliveryTimeNameFrom: string;
  deleted: boolean;
  error?: {
    message?: string;
  };
}

export type InternalDeleteDeliveryTimeExchangesResponseDto =
  | InternalDeleteDeliveryTimeExchangesResponseItemDto[]
  | null;
