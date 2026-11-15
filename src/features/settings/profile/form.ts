import type { TFunction } from 'i18next';
import * as yup from 'yup';

export type ProfileFormType = {
  currentAccount?: string;
  companyName: string;
  companyCode: string;
  companyNamePhonetic: string;
  billingName: string;
  postalCode: string;
  prefecture: string;
  address1: string;
  address2?: string;
  phoneNumber?: string;
  email: string;
  deliveryManageFlag?: boolean;
};

const PROFILE_NAME_MAX_LENGTH = 100;
const PROFILE_ADDRESS_MAX_LENGTH = 100;

export const profileFormSchema = (t: TFunction) => {
  return yup.object({
    currentAccount: yup.string().optional(),
    companyName: yup
      .string()
      .max(PROFILE_NAME_MAX_LENGTH, t('setting.profile:form.companyName.validation.maxLength'))
      .required(t('setting.profile:form.companyName.validation.required')),
    companyCode: yup.string().required(),
    companyNamePhonetic: yup
      .string()
      .required(t('setting.profile:form.companyNamePhonetic.validation.required'))
      .max(PROFILE_NAME_MAX_LENGTH, t('setting.profile:form.companyNamePhonetic.validation.maxLength'))
      .matches(/^[\p{L}\p{M} 0-9'-]+$/u, {
        message: t('setting.profile:form.companyNamePhonetic.validation.phonetic'),
        excludeEmptyString: true,
      })
      .test('not-blank', t('setting.profile:form.companyNamePhonetic.validation.notBlank'), (value) => {
        if (value === undefined || value === null || value === '') return true;
        return value.trim().length > 0;
      }),
    billingName: yup
      .string()
      .required(t('setting.profile:form.billingName.validation.required'))
      .max(PROFILE_NAME_MAX_LENGTH, t('setting.profile:form.billingName.validation.maxLength')),
    postalCode: yup
      .string()
      .required(t('setting.profile:form.postalCode.validation.required'))
      .matches(/^(?:[0-9]{1,7}|[0-9]{3}-[0-9]{1,4})$/, {
        message: t('setting.profile:form.postalCode.validation.maxLengthNumeric'),
        excludeEmptyString: true,
      }),
    prefecture: yup.string().required(t('setting.profile:form.prefecture.validation.required')),
    address1: yup
      .string()
      .required(t('setting.profile:form.address1.validation.required'))
      .max(PROFILE_ADDRESS_MAX_LENGTH, t('setting.profile:form.address1.validation.maxLength')),
    address2: yup
      .string()
      .max(PROFILE_ADDRESS_MAX_LENGTH, t('setting.profile:form.address2.validation.maxLength'))
      .optional(),
    phoneNumber: yup
      .string()
      .required(t('setting.profile:form.phoneNumber.validation.required'))
      .matches(/^[0-9-]+$/, t('setting.profile:form.phoneNumber.validation.invalid')),
    email: yup
      .string()
      .email(t('setting.profile:form.email.validation.invalid'))
      .required(t('setting.profile:form.email.validation.required')),
    deliveryManageFlag: yup.boolean().optional(),
  });
};
