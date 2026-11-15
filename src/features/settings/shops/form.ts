import type { TFunction } from 'i18next';
import * as yup from 'yup';
import {
  DELIV_SLIP_ISSUE_METHOD_CODE,
  SHIPPER_SETTING_TYPE_CODE,
} from '../../../shared/constants/const';

export const SHOP_NAME_MAX_LENGTH = 100;
export const SHOP_NAME_S_MAX_LENGTH = 20;
export const SHOP_ADDRESS_MAX_LENGTH = 100;

export interface CreateShopFormType {
  ecSiteCode: string;
  ecSiteManagePageURL?: string;
  custShopName: string;
  phonetic?: string;
  custShopNameS: string;
  reflectAddressFromBasicInfo: boolean;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string;
  address3?: string;
  phone: string;
  eMail?: string;
  shipperSettingTypeCode: string;
  autoOrderBundleFlag: boolean;
  giftFlagHideMoneyFlag: boolean;
  optimalTransporterExchangeFlag: boolean;
  delivSlipIssueMethodCode: string;
  custShopStoreName?: string;
}

export const defaultCreateShopFormValues: CreateShopFormType = {
  ecSiteCode: '',
  ecSiteManagePageURL: '',
  custShopName: '',
  phonetic: '',
  custShopNameS: '',
  reflectAddressFromBasicInfo: false,
  zipCode: '',
  prefName: '',
  address1: '',
  address2: '',
  address3: '',
  phone: '',
  eMail: '',
  shipperSettingTypeCode: SHIPPER_SETTING_TYPE_CODE.STORE_ONLY,
  autoOrderBundleFlag: false,
  giftFlagHideMoneyFlag: false,
  optimalTransporterExchangeFlag: true,
  delivSlipIssueMethodCode: DELIV_SLIP_ISSUE_METHOD_CODE.ELECTRONIC,
  custShopStoreName: '',
};

export const createShopSchema = (t: TFunction, delivSlipIssueMethodCodes: string[]) => {
  return yup.object({
    ecSiteCode: yup.string().required(t('setting.shops:shopForm.validation.ecSiteCode.required')),
    ecSiteManagePageURL: yup.string().optional().nullable(),
    custShopName: yup
      .string()
      .required(t('setting.shops:shopForm.validation.custShopName.required'))
      .max(SHOP_NAME_MAX_LENGTH, t('setting.shops:shopForm.validation.custShopName.maxLength')),
    phonetic: yup
      .string()
      .max(SHOP_NAME_MAX_LENGTH, t('setting.shops:shopForm.validation.phonetic.maxLength'))
      .matches(/^[\p{L}\p{M} 0-9'-]+$/u, {
        message: t('setting.shops:shopForm.validation.phonetic.phonetic'),
        excludeEmptyString: true,
      })
      .test('not-blank', t('setting.shops:shopForm.validation.phonetic.notBlank'), (value) => {
        if (value === undefined || value === null || value === '') return true;
        return value.trim().length > 0;
      })
      .optional()
      .nullable(),
    custShopNameS: yup
      .string()
      .required(t('setting.shops:shopForm.validation.custShopNameS.required'))
      .max(SHOP_NAME_S_MAX_LENGTH, t('setting.shops:shopForm.validation.custShopNameS.maxLength')),
    reflectAddressFromBasicInfo: yup.boolean().optional(),
    zipCode: yup
      .string()
      .required(t('setting.shops:shopForm.validation.zipCode.required'))
      .matches(/^(?:[0-9]{1,7}|[0-9]{3}-[0-9]{1,4})$/, {
        message: t('setting.shops:shopForm.validation.zipCode.maxLengthNumeric'),
        excludeEmptyString: true,
      }),
    prefName: yup.string().required(t('setting.shops:shopForm.validation.prefName.required')),
    address1: yup
      .string()
      .required(t('setting.shops:shopForm.validation.address1.required'))
      .max(SHOP_ADDRESS_MAX_LENGTH, t('setting.shops:shopForm.validation.address1.maxLength')),
    address2: yup
      .string()
      .required(t('setting.shops:shopForm.validation.address2.required'))
      .max(SHOP_ADDRESS_MAX_LENGTH, t('setting.shops:shopForm.validation.address2.maxLength')),
    address3: yup
      .string()
      .max(SHOP_ADDRESS_MAX_LENGTH, t('setting.shops:shopForm.validation.address3.maxLength'))
      .optional()
      .nullable(),
    phone: yup
      .string()
      .required(t('setting.shops:shopForm.validation.phone.required'))
      .matches(/^[0-9-]+$/, {
        message: t('setting.shops:shopForm.validation.phone.numericHyphen'),
        excludeEmptyString: true,
      }),
    eMail: yup
      .string()
      .nullable()
      .transform((value) => (value === '' ? null : value))
      .test('email-format', t('setting.shops:shopForm.validation.eMail.format'), (value) => {
        if (!value || value === '') return true;
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }),
    shipperSettingTypeCode: yup
      .string()
      .required(t('setting.shops:shopForm.validation.shipperSettingTypeCode.required'))
      .oneOf(
        Object.values(SHIPPER_SETTING_TYPE_CODE),
        t('setting.shops:shopForm.validation.shipperSettingTypeCode.invalid'),
      ),
    autoOrderBundleFlag: yup.boolean().required(),
    giftFlagHideMoneyFlag: yup.boolean().required(),
    optimalTransporterExchangeFlag: yup.boolean().required(),
    custShopStoreName: yup
      .string()
      .max(SHOP_NAME_MAX_LENGTH, t('setting.shops:shopForm.validation.custShopStoreName.maxLength'))
      .optional()
      .nullable(),
    delivSlipIssueMethodCode: yup
      .string()
      .transform((value) => (value == null ? '' : String(value)))
      .required(t('setting.shops:shopForm.validation.delivSlipIssueMethodCode.required'))
      .test(
        'valid-deliv-slip-code',
        t('setting.shops:shopForm.validation.delivSlipIssueMethodCode.invalid'),
        (value) => !!value && delivSlipIssueMethodCodes.includes(String(value)),
      ),
  });
};

export interface UpdateShopFormType {
  ecSiteCode: string;
  ecSiteManagePageURL?: string;
  custShopName: string;
  phonetic?: string;
  custShopNameS: string;
  reflectAddressFromBasicInfo: boolean;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string;
  address3?: string;
  phone: string;
  eMail?: string;
  shipperSettingTypeCode: string;
  autoOrderBundleFlag: boolean;
  giftFlagHideMoneyFlag: boolean;
  optimalTransporterExchangeFlag: boolean;
  delivSlipIssueMethodCode: string;
  custShopStoreName?: string;
  updateDateTime: string;
}

export const updateShopSchema = (t: TFunction, delivSlipIssueMethodCodes: string[]) => {
  return yup.object({
    ecSiteCode: yup.string().required(t('setting.shops:shopForm.validation.ecSiteCode.required')),
    ecSiteManagePageURL: yup.string().optional().nullable(),
    custShopName: yup
      .string()
      .required(t('setting.shops:shopForm.validation.custShopName.required'))
      .max(SHOP_NAME_MAX_LENGTH, t('setting.shops:shopForm.validation.custShopName.maxLength')),
    phonetic: yup
      .string()
      .max(SHOP_NAME_MAX_LENGTH, t('setting.shops:shopForm.validation.phonetic.maxLength'))
      .matches(/^[\p{L}\p{M} 0-9'-]+$/u, {
        message: t('setting.shops:shopForm.validation.phonetic.phonetic'),
        excludeEmptyString: true,
      })
      .test('not-blank', t('setting.shops:shopForm.validation.phonetic.notBlank'), (value) => {
        if (value === undefined || value === null || value === '') return true;
        return value.trim().length > 0;
      })
      .optional()
      .nullable(),
    custShopNameS: yup
      .string()
      .required(t('setting.shops:shopForm.validation.custShopNameS.required'))
      .max(SHOP_NAME_S_MAX_LENGTH, t('setting.shops:shopForm.validation.custShopNameS.maxLength')),
    reflectAddressFromBasicInfo: yup.boolean().optional(),
    zipCode: yup
      .string()
      .required(t('setting.shops:shopForm.validation.zipCode.required'))
      .matches(/^(?:[0-9]{1,7}|[0-9]{3}-[0-9]{1,4})$/, {
        message: t('setting.shops:shopForm.validation.zipCode.maxLengthNumeric'),
        excludeEmptyString: true,
      }),
    prefName: yup.string().required(t('setting.shops:shopForm.validation.prefName.required')),
    address1: yup
      .string()
      .required(t('setting.shops:shopForm.validation.address1.required'))
      .max(SHOP_ADDRESS_MAX_LENGTH, t('setting.shops:shopForm.validation.address1.maxLength')),
    address2: yup
      .string()
      .required(t('setting.shops:shopForm.validation.address2.required'))
      .max(SHOP_ADDRESS_MAX_LENGTH, t('setting.shops:shopForm.validation.address2.maxLength')),
    address3: yup
      .string()
      .max(SHOP_ADDRESS_MAX_LENGTH, t('setting.shops:shopForm.validation.address3.maxLength'))
      .optional()
      .nullable(),
    phone: yup
      .string()
      .required(t('setting.shops:shopForm.validation.phone.required'))
      .matches(/^[0-9-]+$/, {
        message: t('setting.shops:shopForm.validation.phone.numericHyphen'),
        excludeEmptyString: true,
      }),
    eMail: yup
      .string()
      .nullable()
      .transform((value) => (value === '' ? null : value))
      .test('email-format', t('setting.shops:shopForm.validation.eMail.format'), (value) => {
        if (!value || value === '') return true;
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }),
    shipperSettingTypeCode: yup
      .string()
      .required(t('setting.shops:shopForm.validation.shipperSettingTypeCode.required'))
      .oneOf(
        Object.values(SHIPPER_SETTING_TYPE_CODE),
        t('setting.shops:shopForm.validation.shipperSettingTypeCode.invalid'),
      ),
    autoOrderBundleFlag: yup.boolean().required(),
    giftFlagHideMoneyFlag: yup.boolean().required(),
    optimalTransporterExchangeFlag: yup.boolean().required(),
    custShopStoreName: yup
      .string()
      .max(SHOP_NAME_MAX_LENGTH, t('setting.shops:shopForm.validation.custShopStoreName.maxLength'))
      .optional()
      .nullable(),
    delivSlipIssueMethodCode: yup
      .string()
      .transform((value) => (value == null ? '' : String(value)))
      .required(t('setting.shops:shopForm.validation.delivSlipIssueMethodCode.required'))
      .test(
        'valid-deliv-slip-code',
        t('setting.shops:shopForm.validation.delivSlipIssueMethodCode.invalid'),
        (value) => !!value && delivSlipIssueMethodCodes.includes(String(value)),
      ),
    updateDateTime: yup.string().required(),
  });
};

export interface TemuCredentialsFormType {
  accessToken: string;
}

export const defaultTemuCredentialsFormValues: TemuCredentialsFormType = {
  accessToken: '',
};

export const temuCredentialsSchema = (t: TFunction) => {
  return yup.object({
    accessToken: yup
      .string()
      .required(t('setting.shops:apiSettings.validation.accessToken.required')),
  });
};

export interface CrossMallCredentialsFormType {
  apiKey: string;
  account: string;
}

export const defaultCrossMallCredentialsFormValues: CrossMallCredentialsFormType = {
  apiKey: '',
  account: '',
};

export const crossMallCredentialsSchema = (t: TFunction) => {
  return yup.object({
    apiKey: yup
      .string()
      .required(t('setting.shops:apiSettings.malls.crossMall.validation.apiKey.required')),
    account: yup
      .string()
      .required(t('setting.shops:apiSettings.malls.crossMall.validation.account.required')),
  });
};
