export interface InternalGetPaymentMethodsRequestDto {
  offset?: number;
  limit?: number;
}

export interface InternalPaymentMethodDto {
  custShopCode: string;
  custShopName: string;
  ecSiteCode: string;
  ecSiteName: string;
  paymentMethodNameFrom: string;
  paymentMethodCodeTo: string;
  paymentMethodNameTo: string;
}

export interface InternalGetPaymentMethodsResponseDto {
  paymentMethods: InternalPaymentMethodDto[];
  totalCount: number;
}

export interface CommonPaymentMethodItemDto {
  ecSiteName: string;
  paymentMethodNameFrom: string;
  paymentMethodNameTo: string;
}

export type InternalGetCommonPaymentMethodsResponseDto = CommonPaymentMethodItemDto[];

export type PaymentMethodListRow =
  | InternalPaymentMethodDto
  | (CommonPaymentMethodItemDto & { isCommonData: true });

export interface InternalDeletePaymentMethodsRequestDto {
  paymentMethodExchanges: Array<{
    custShopCode: string;
    paymentMethodNameFrom: string;
  }>;
}

export interface InternalCreatePaymentMethodsRequestDto {
  custShopCode: string;
  paymentMethodNameFrom: string;
  paymentMethodCodeTo: string;
}

export type InternalCreatePaymentMethodsResponseDto = undefined;

export interface InternalDeletePaymentMethodsResponseItemDto {
  custShopCode: string;
  paymentMethodNameFrom: string;
  deleted: boolean;
  error?: {
    message?: string;
  };
}

export type InternalDeletePaymentMethodsResponseDto =
  | InternalDeletePaymentMethodsResponseItemDto[]
  | null;
