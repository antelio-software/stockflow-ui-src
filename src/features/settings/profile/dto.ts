export interface InternalGetAccountSettingsResponseDto {
  companyCode: string;
  companyName: string | null;
  phonetic: string | null;
  companyInvoiceName: string | null;
  zipCode: string | null;
  prefName: string | null;
  address1: string | null;
  address2: string | null;
  phone: string | null;
  eMail: string | null;
  deliveryManageFlag: boolean;
  updateDateTime: string;
}

export type UpdateAccountSettingsRequestDto = {
  companyName: string;
  phonetic: string;
  companyInvoiceName: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string | null;
  phone: string;
  eMail: string | null;
  deliveryManageFlag: boolean;
  updateDateTime: string;
};
