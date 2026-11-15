import { yupResolver } from '@hookform/resolvers/yup';
import type { TFunction } from 'i18next';
import * as yup from 'yup';
import type { InternalCreateDeliveryRequestDto } from '../dtos/delivery-create-dto';

export interface CreateDeliveryItemFormType {
  id: string;
  ecItemNo?: string;
  itemName?: string;
  unitPrice?: string;
  qtyOrder?: string;
}

export interface CreateDeliveryFormType {
  dateOrder?: string;
  custShopCode?: string;
  ecOrderItems: CreateDeliveryItemFormType[];
  ecCustomerCode?: string;
  shippingName?: string;
  shippingNamePhonetic?: string;
  shippingZipCode?: string;
  shippingPrefName?: string;
  shippingAddress1?: string;
  shippingAddress2?: string;
  shippingAddress3?: string;
  shippingPhone?: string;
  shippingEMail?: string;
  transporterCode?: string;
  dateDesiredDelivery?: string;
  deliveryTimeCode?: string;
  delivSlipIssueMethodCode?: string;
  paymentMethodCode?: string;
  shippingTagDescription?: string;
  orderOptionNo?: string;
}

export const createEmptyDeliveryItem = (): CreateDeliveryItemFormType => ({
  id:
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
  ecItemNo: undefined,
  itemName: undefined,
  unitPrice: '',
  qtyOrder: '',
});

export const defaultCreateDeliveryFormValues: CreateDeliveryFormType = {
  dateOrder: undefined,
  custShopCode: undefined,
  ecOrderItems: [createEmptyDeliveryItem()],
  ecCustomerCode: undefined,
  shippingName: undefined,
  shippingNamePhonetic: undefined,
  shippingZipCode: undefined,
  shippingPrefName: undefined,
  shippingAddress1: undefined,
  shippingAddress2: undefined,
  shippingAddress3: undefined,
  shippingPhone: undefined,
  shippingEMail: undefined,
  transporterCode: undefined,
  dateDesiredDelivery: undefined,
  deliveryTimeCode: undefined,
  delivSlipIssueMethodCode: undefined,
  paymentMethodCode: undefined,
  shippingTagDescription: undefined,
  orderOptionNo: undefined,
};

const deliveryItemSchema = (t: TFunction) =>
  yup.object({
    ecItemNo: yup.string().required(t('delivery.create:validation.item.ecItemNo.required')),
    itemName: yup.string().optional(),
    unitPrice: yup
      .string()
      .transform((value) => (value ?? '').trim())
      .matches(/^[0-9]*$/, {
        excludeEmptyString: true,
        message: t('delivery.create:validation.item.unitPrice.numeric'),
      })
      .optional(),
    qtyOrder: yup
      .string()
      .required(t('delivery.create:validation.item.qtyOrder.required'))
      .test('qty-positive', t('delivery.create:validation.item.qtyOrder.positive'), (value) => {
        if (!value) return false;
        const parsed = Number.parseInt(value, 10);
        return Number.isFinite(parsed) && parsed > 0;
      }),
  });

export const createDeliveryFormSchema = (t: TFunction, delivSlipIssueMethodCodes: string[]) =>
  yup.object({
    dateOrder: yup.string().required(t('delivery.create:validation.dateOrder.required')),
    custShopCode: yup.string().required(t('delivery.create:validation.custShopCode.required')),
    ecOrderItems: yup
      .array()
      .of(deliveryItemSchema(t))
      .min(1, t('delivery.create:validation.ecOrderItems.min'))
      .test(
        'duplicate-ec-item-no',
        t('delivery.create:validation.item.ecItemNo.duplicate'),
        (items) => {
          if (!items) return true;
          const values = items
            .map((item) => item?.ecItemNo?.trim())
            .filter((value): value is string => !!value);
          return new Set(values).size === values.length;
        },
      ),
    ecCustomerCode: yup.string().required(t('delivery.create:validation.ecCustomerCode.required')),
    shippingName: yup.string().required(t('delivery.create:validation.shippingName.required')),
    shippingNamePhonetic: yup.string().optional(),
    shippingZipCode: yup
      .string()
      .required(t('delivery.create:validation.shippingZipCode.required')),
    shippingPrefName: yup
      .string()
      .required(t('delivery.create:validation.shippingPrefName.required')),
    shippingAddress1: yup
      .string()
      .required(t('delivery.create:validation.shippingAddress1.required')),
    shippingAddress2: yup.string().optional(),
    shippingAddress3: yup.string().optional(),
    shippingPhone: yup.string().required(t('delivery.create:validation.shippingPhone.required')),
    shippingEMail: yup
      .string()
      .email(t('delivery.create:validation.shippingEMail.email'))
      .optional()
      .nullable(),
    transporterCode: yup
      .string()
      .required(t('delivery.create:validation.transporterCode.required')),
    dateDesiredDelivery: yup.string().optional(),
    deliveryTimeCode: yup.string().optional(),
    delivSlipIssueMethodCode: yup
      .string()
      .required(t('delivery.create:validation.delivSlipIssueMethodCode.required'))
      .oneOf(
        delivSlipIssueMethodCodes,
        t('delivery.create:validation.delivSlipIssueMethodCode.invalid'),
      ),
    paymentMethodCode: yup.string().optional(),
    shippingTagDescription: yup.string().optional(),
    orderOptionNo: yup.string().optional(),
  });

export const createDeliveryResolver = (t: TFunction, delivSlipIssueMethodCodes: string[]) =>
  yupResolver(createDeliveryFormSchema(t, delivSlipIssueMethodCodes));

const parseNumberOrUndefined = (value?: string) => {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
};

export const convertCreateDeliveryFormToRequest = (
  form: CreateDeliveryFormType,
): InternalCreateDeliveryRequestDto => {
  return {
    dateOrder: form.dateOrder ?? '',
    custShopCode: form.custShopCode ?? '',
    ecOrderItems: form.ecOrderItems.map((item) => ({
      ecItemNo: item.ecItemNo ?? '',
      qtyOrder: parseNumberOrUndefined(item.qtyOrder) ?? 0,
      unitPrice: parseNumberOrUndefined(item.unitPrice) ?? undefined,
    })),
    ecCustomerCode: form.ecCustomerCode ?? '',
    shippingName: form.shippingName ?? '',
    shippingNamePhonetic: form.shippingNamePhonetic?.trim() || undefined,
    shippingZipCode: form.shippingZipCode ?? '',
    shippingPrefName: form.shippingPrefName ?? '',
    shippingAddress1: form.shippingAddress1 ?? '',
    shippingAddress2: form.shippingAddress2?.trim() || undefined,
    shippingAddress3: form.shippingAddress3?.trim() || undefined,
    shippingPhone: form.shippingPhone ?? '',
    shippingEMail: form.shippingEMail?.trim() || undefined,
    transporterCode: form.transporterCode ?? '',
    dateDesiredDelivery: form.dateDesiredDelivery?.trim() || undefined,
    deliveryTimeCode: form.deliveryTimeCode ?? undefined,
    delivSlipIssueMethodCode: form.delivSlipIssueMethodCode ?? '',
    paymentMethodCode: form.paymentMethodCode ?? undefined,
    shippingTagDescription: form.shippingTagDescription?.trim() || undefined,
    orderOptionNo: form.orderOptionNo?.trim() || undefined,
  };
};
