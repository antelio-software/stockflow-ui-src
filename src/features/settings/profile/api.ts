import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type { InternalGetAccountSettingsResponseDto, UpdateAccountSettingsRequestDto } from './dto';
import type { ProfileFormType } from './form';

export const mapFormToUpdateRequest = (
  formData: ProfileFormType,
  originalData?: InternalGetAccountSettingsResponseDto,
): UpdateAccountSettingsRequestDto => {
  if (!originalData) {
    throw new Error('Account settings data is required for update');
  }

  if (!originalData.updateDateTime) {
    throw new Error('updateDateTime is required for updating account settings');
  }

  const normalizeValue = (val: string | null | undefined): string => {
    return val === undefined || val === null ? '' : val;
  };

  const normalizeNullableValue = (val: string | null | undefined): string | null => {
    return val === undefined || val === '' ? null : val;
  };

  const prefName = formData.prefecture || '';

  const updateData: UpdateAccountSettingsRequestDto = {
    companyName: normalizeValue(formData.companyName),
    phonetic: normalizeValue(formData.companyNamePhonetic),
    companyInvoiceName: normalizeValue(formData.billingName),
    zipCode: normalizeValue(formData.postalCode),
    prefName: prefName,
    address1: normalizeValue(formData.address1),
    address2: normalizeNullableValue(formData.address2),
    phone: normalizeValue(formData.phoneNumber),
    eMail: normalizeNullableValue(formData.email),
    deliveryManageFlag: formData.deliveryManageFlag ?? false,
    updateDateTime: originalData.updateDateTime,
  };

  return updateData;
};

export const profileApi = {
  getAccountSettings: withErrorHandling(
    async (): Promise<InternalGetAccountSettingsResponseDto> => {
      const url = ApiDef.internal.settings.accountSettings.get();
      const response = await AxiosUtil.get<InternalGetAccountSettingsResponseDto>(url);
      return response.data;
    },
    'Failed to fetch account settings',
  ),

  updateAccountSettings: withErrorHandling(
    async (
      data: UpdateAccountSettingsRequestDto,
    ): Promise<InternalGetAccountSettingsResponseDto> => {
      const url = ApiDef.internal.settings.accountSettings.update();
      const response = await AxiosUtil.put<
        InternalGetAccountSettingsResponseDto,
        UpdateAccountSettingsRequestDto
      >(url, data);
      return response.data;
    },
    'Failed to update account settings',
  ),
};
