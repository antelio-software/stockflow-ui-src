interface SystemMasterCodeResponseDto {
  code: string;
  name: string;
}

export type InternalGetItemTypeCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetItemGroupCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetEcSiteCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetSiteCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetTransporterCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetArrivalTransporterTypeCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetPrefNameResponseDto = SystemMasterCodeResponseDto;

export type InternalGetEcOrderStateCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetOptionWrappingCodeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetTransporterCodeB2BResponseDto = SystemMasterCodeResponseDto;

export type InternalGetTransporterCodeB2CResponseDto = SystemMasterCodeResponseDto;

export type InternalGetDeliveryTimeResponseDto = SystemMasterCodeResponseDto;

export type InternalGetPaymentMethodResponseDto = SystemMasterCodeResponseDto;

export type InternalGetDelivSlipIssueMethodResponseDto = SystemMasterCodeResponseDto;

export interface InternalGetItemNoResponseDto extends SystemMasterCodeResponseDto {
  salesPageURL?: string | null;
  idManageFlag?: boolean;
}

export type InternalGetItemNoNonSetItemResponseDto = SystemMasterCodeResponseDto;
