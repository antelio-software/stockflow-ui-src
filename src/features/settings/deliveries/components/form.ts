import type { TFunction } from 'i18next';
import * as yup from 'yup';

export type SearchDeliveriesFormType = {
  ecCustomerNameOrCode?: string;
};

export const DEFAULT_DELIVERIES_SEARCH_CONDITION: SearchDeliveriesFormType = {
  ecCustomerNameOrCode: undefined,
};

export interface CreateEcCustomerFormType {
  ecCustomerCode: string;
  name: string;
  namePhonetic: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string;
  address3: string;
  phone: string;
  eMail: string;
  memo: string;
}

export interface UpdateEcCustomerFormType extends CreateEcCustomerFormType {
  updateDateTime: string;
}

export const EC_CUSTOMER_NAME_MAX_LENGTH = 100;
export const EC_CUSTOMER_CODE_MAX_LENGTH = 20;
export const EC_CUSTOMER_ADDRESS_MAX_LENGTH = 100;

export const defaultCreateEcCustomerFormValues: CreateEcCustomerFormType = {
  ecCustomerCode: '',
  name: '',
  namePhonetic: '',
  zipCode: '',
  prefName: '',
  address1: '',
  address2: '',
  address3: '',
  phone: '',
  eMail: '',
  memo: '',
};

export const defaultUpdateEcCustomerFormValues: UpdateEcCustomerFormType = {
  ...defaultCreateEcCustomerFormValues,
  updateDateTime: '',
};

export const createEcCustomerSchema = (t: TFunction) =>
  yup.object({
    ecCustomerCode: yup
      .string()
      .max(
        EC_CUSTOMER_CODE_MAX_LENGTH,
        t('setting.deliveries:create.validation.ecCustomerCode.maxLength'),
      )
      .optional(),
    name: yup
      .string()
      .required(t('setting.deliveries:create.validation.name.required'))
      .max(EC_CUSTOMER_NAME_MAX_LENGTH, t('setting.deliveries:create.validation.name.maxLength')),
    namePhonetic: yup
      .string()
      .max(
        EC_CUSTOMER_NAME_MAX_LENGTH,
        t('setting.deliveries:create.validation.namePhonetic.maxLength'),
      )
      .matches(/^[\p{L}\p{M} 0-9'-]+$/u, {
        message: t('setting.deliveries:create.validation.namePhonetic.phonetic'),
        excludeEmptyString: true,
      })
      .test('not-blank', t('setting.deliveries:create.validation.namePhonetic.notBlank'), (value) => {
        if (value === undefined || value === null || value === '') return true;
        return value.trim().length > 0;
      })
      .optional(),
    zipCode: yup
      .string()
      .required(t('setting.deliveries:create.validation.zipCode.required'))
      .matches(/^(?:[0-9]{1,7}|[0-9]{3}-[0-9]{1,4})$/, {
        message: t('setting.deliveries:create.validation.zipCode.maxLengthNumeric'),
        excludeEmptyString: true,
      }),
    prefName: yup.string().required(t('setting.deliveries:create.validation.prefName.required')),
    address1: yup
      .string()
      .required(t('setting.deliveries:create.validation.address1.required'))
      .max(
        EC_CUSTOMER_ADDRESS_MAX_LENGTH,
        t('setting.deliveries:create.validation.address1.maxLength'),
      ),
    address2: yup
      .string()
      .max(
        EC_CUSTOMER_ADDRESS_MAX_LENGTH,
        t('setting.deliveries:create.validation.address2.maxLength'),
      )
      .optional(),
    address3: yup
      .string()
      .max(
        EC_CUSTOMER_ADDRESS_MAX_LENGTH,
        t('setting.deliveries:create.validation.address3.maxLength'),
      )
      .optional(),
    phone: yup
      .string()
      .required(t('setting.deliveries:create.validation.phone.required'))
      .matches(/^[0-9-]+$/, {
        message: t('setting.deliveries:create.validation.phone.numericHyphen'),
        excludeEmptyString: true,
      }),
    eMail: yup
      .string()
      .nullable()
      .transform((value) => (value === '' ? null : value))
      .email(t('setting.deliveries:create.validation.eMail.format'))
      .optional(),
    memo: yup.string().optional(),
  });

export const updateEcCustomerSchema = (t: TFunction) =>
  createEcCustomerSchema(t).shape({
    updateDateTime: yup.string().required(),
  });

export const deliveriesBulkRowSchema = (t: TFunction) => createEcCustomerSchema(t);
