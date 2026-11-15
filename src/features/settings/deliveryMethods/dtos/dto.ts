export interface InternalGetDeliveryMethodsRequestDto {
  offset?: number;
  limit?: number;
}

export interface InternalDeliveryMethodDto {
  transporterCodeTo: string;
  transporterNameTo: string;
  transporterNameFrom: string;
  ecSiteName: string;
  ecSiteCode: string;
  custShopName: string;
  custShopCode: string;
}

export interface InternalGetDeliveryMethodsResponseDto {
  transporters: InternalDeliveryMethodDto[];
  totalCount: number;
}

export interface CommonTransporterItemDto {
  ecSiteName: string;
  transporterNameFrom: string;
  transporterNameTo: string;
}

export type InternalGetCommonTransportersResponseDto = CommonTransporterItemDto[];

export type DeliveryMethodListRow =
  | InternalDeliveryMethodDto
  | (CommonTransporterItemDto & { isCommonData: true });

export interface InternalDeleteDeliveryMethodsRequestDto {
  transporterExchanges: Array<{
    custShopCode: string;
    transporterNameFrom: string;
  }>;
}

export interface InternalCreateDeliveryMethodsRequestDto {
  custShopCode: string;
  transporterNameFrom?: string | null;
  transporterCodeTo: string;
}

export type InternalCreateDeliveryMethodsResponseDto = undefined;

export interface InternalDeleteDeliveryMethodsResponseItemDto {
  custShopCode: string;
  transporterNameFrom: string;
  deleted: boolean;
  error?: {
    message?: string;
  };
}

export type InternalDeleteDeliveryMethodsResponseDto =
  | InternalDeleteDeliveryMethodsResponseItemDto[]
  | null;
