export interface InternalGetEcCustomersRequestDto {
  offset?: number;
  limit?: number;
  ecCustomerNameOrCode?: string;
}

export interface InternalEcCustomerDto {
  ecCustomerCode: string;
  name?: string | null;
  zipCode?: string | null;
  prefName?: string | null;
  address1?: string | null;
  address2?: string | null;
  address3?: string | null;
  phone?: string | null;
  eMail?: string | null;
  memo?: string | null;
}

export interface InternalGetEcCustomersResponseDto {
  ecCustomers: InternalEcCustomerDto[];
  totalCount: number;
}

export interface InternalEcCustomerIdAutoNumberingResponseDto {
  enableIdAutoNumbering: boolean;
}

export interface InternalGetEcCustomerDetailResponseDto {
  ecCustomerCode: string;
  name: string;
  namePhonetic?: string | null;
  zipCode: string;
  prefName: string;
  address1: string;
  address2?: string | null;
  address3?: string | null;
  phone: string;
  eMail?: string | null;
  memo?: string | null;
  updateDateTime: string;
}

export interface InternalCreateEcCustomerRequestDto {
  ecCustomerCode?: string;
  name: string;
  namePhonetic?: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2?: string;
  address3?: string;
  phone: string;
  eMail?: string;
  memo?: string;
}

export type InternalCreateEcCustomerResponseDto = undefined;

export interface InternalUpdateEcCustomerRequestDto {
  name: string;
  namePhonetic?: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2?: string;
  address3?: string;
  phone: string;
  eMail?: string;
  memo?: string;
  updateDateTime: string;
}

export type InternalUpdateEcCustomerResponseDto = undefined;

export interface InternalImportEcCustomersErrorDetail {
  line?: number | null;
  error?: {
    message?: string | null;
    code?: string | null;
    type?: string | null;
  } | null;
}

export interface InternalImportEcCustomersResponseDto {
  createCount: number;
  errors: InternalImportEcCustomersErrorDetail[];
}
