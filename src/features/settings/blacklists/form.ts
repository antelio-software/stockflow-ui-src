import type { TFunction } from 'i18next';
import * as yup from 'yup';

export interface BlacklistCreateFormType {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export const defaultBlacklistCreateFormValues: BlacklistCreateFormType = {
  name: '',
  address: '',
  phone: '',
  email: '',
};

const blacklistCreateBaseSchema = (t: TFunction) =>
  yup.object({
    name: yup
      .string()
      .max(100, t('setting.blacklists:newForm.validation.name.maxLength'))
      .optional()
      .nullable(),
    address: yup
      .string()
      .max(200, t('setting.blacklists:newForm.validation.address.maxLength'))
      .optional()
      .nullable(),
    phone: yup
      .string()
      .transform((value) => (value ?? '').trim() || undefined)
      .matches(/^\d+(?:-\d+)*$/, {
        message: t('setting.blacklists:newForm.validation.phone.numeric'),
        excludeEmptyString: true,
      })
      .optional()
      .nullable(),
    email: yup
      .string()
      .email(t('setting.blacklists:newForm.validation.email.format'))
      .optional()
      .nullable(),
  });

export const blacklistCreateFormSchema = (t: TFunction) =>
  blacklistCreateBaseSchema(t).test(
    'any-required',
    t('setting.blacklists:newForm.toast.anyRequired'),
    (value) => {
      if (!value) return false;
      const name = value.name?.trim() ?? '';
      const address = value.address?.trim() ?? '';
      const phone = value.phone?.trim() ?? '';
      const email = value.email?.trim() ?? '';
      return name.length > 0 || address.length > 0 || phone.length > 0 || email.length > 0;
    },
  );

export const blacklistBulkRowSchema = (t: TFunction) => blacklistCreateBaseSchema(t);
