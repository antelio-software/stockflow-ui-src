export interface InternalGetECOrderIncludingListRequestDto {
  shippingName?: string;
  offset?: number;
  limit?: number;
}

export interface InternalGetECOrderIncludingListRowDto {
  includingGroupNo: number;
  custShopCode?: string | null;
  orderNo?: string | null;
  orderName?: string | null;
  shippingName?: string | null;
  dateDesiredDelivery?: string | null;
  deliveryTimeCode?: string | null;
  transporterCode?: string | null;
  transporterName?: string | null;
}

export interface InternalGetECOrderIncludingListResponseDto {
  includingList: InternalGetECOrderIncludingListRowDto[];
  totalCount: number;
}

export interface SetECOrderIncludingDto {
  includingGroupNo: number;
  custShopCode: string;
  orderNos: string[];
}

export interface InternalSetECOrderIncludingRequestDto {
  includingFlag: boolean;
  setIncludingList: SetECOrderIncludingDto[];
}

export interface InternalSetECOrderIncludingResponseError {
  message: string;
  errorId?: 'COMMON_001';
}

export interface InternalSetECOrderIncludingResponseDto extends SetECOrderIncludingDto {
  includingFlag: boolean;
  success: boolean;
  error?: InternalSetECOrderIncludingResponseError;
}
