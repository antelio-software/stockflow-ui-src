import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { optionalStringSchema, requiredMessage, transformNumber } from '../orders/form/helpers';

function isDateStrictlyAfterToday(dateStr: string | undefined): boolean {
  if (!dateStr || !dateStr.trim()) return true;
  const normalized = dateStr.replace(/\//g, '-').trim();
  const parts = normalized.split('-').map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return true;
  const [y, m, d] = parts;
  const inputDate = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  inputDate.setHours(0, 0, 0, 0);
  return inputDate.getTime() > today.getTime();
}

/** Item master type with optional checkDateExpirationFlag (boolean or string from API) */
type ItemWithCheckExpirationFlag = { checkDateExpirationFlag?: boolean | string };

export function isItemCheckExpirationEnabled(
  item: ItemWithCheckExpirationFlag | undefined,
): boolean {
  if (item?.checkDateExpirationFlag === undefined) return false;
  const v = item.checkDateExpirationFlag;
  if (typeof v === 'boolean') return v;
  return String(v).toLowerCase() === 'true';
}

type ItemWithExpirationFields = {
  dateExpiration?: string;
  dateShippingDeadline?: string;
  enableCheckExpirationDate: boolean;
};

export function hasExpirationOrShippingOrToggle(item: ItemWithExpirationFields): boolean {
  const hasExp = item.dateExpiration != null && String(item.dateExpiration).trim() !== '';
  const hasShip =
    item.dateShippingDeadline != null && String(item.dateShippingDeadline).trim() !== '';
  return hasExp || hasShip || item.enableCheckExpirationDate === true;
}

export function hasExpirationWithoutShippingDeadline(item: {
  dateExpiration?: string;
  dateShippingDeadline?: string;
}): boolean {
  const hasExp = item.dateExpiration != null && String(item.dateExpiration).trim() !== '';
  const hasShip =
    item.dateShippingDeadline != null && String(item.dateShippingDeadline).trim() !== '';
  return hasExp && !hasShip;
}

/**
 * Search condition type for querying arrival plans
 */
export interface SearchArrivalPlansConditionFormType {
  itemPONo?: string;
  dateDelivPromiseFrom?: string;
  dateDelivPromiseTo?: string;
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  packingID?: string;
  poStateCode?: string;
  limit?: number;
  offset?: number;
}

/**
 * Search condition type for querying arrival history (arrived items)
 */
export interface SearchArrivalHistoryConditionFormType {
  itemPONo?: string;
  dateDelivFinishFrom?: string;
  dateDelivFinishTo?: string;
  showCancelPOFlag?: boolean;
  itemNo?: string;
  gtinCode?: string;
  itemName?: string;
  packingID?: string;
  limit?: number;
  offset?: number;
}

/**
 * Individual item type for arrival plan items array
 */
export interface CreateArrivalPlanItemFormType {
  itemNo: string;
  itemName?: string;
  idManageFlag?: boolean;
  qtyPOOrigin: number | '';
  lotNo?: string;
  dateExpiration?: string;
  dateShippingDeadline?: string;
  enableMixedSorting: boolean;
  enableBarcodeAttachment: boolean;
  enableQuantityInspection: boolean;
  enableBubbleWrap: boolean;
  enableDoubleBubbleWrap: boolean;
  enablePutInBag: boolean;
  enableFlyerPrinting: boolean;
  enableAdvancePayment: boolean;
  enableBtoBReturn: boolean;
  enableSpecialIncidentalWork: boolean;
  enableCheckExpirationDate: boolean;
  enableRegisterItemSize: boolean;
}

/**
 * Complete arrival plan registration form type
 */
export interface CreateArrivalPlanFormType {
  dateDelivPromise: string;
  arrivalTransInvNo?: string;
  arrivalTransporterTypeCode: string;
  items: CreateArrivalPlanItemFormType[];
}

/**
 * Default form values for arrival plan registration
 */
export const defaultCreateArrivalPlanFormValues: CreateArrivalPlanFormType = {
  dateDelivPromise: '',
  arrivalTransInvNo: '',
  arrivalTransporterTypeCode: '',
  items: [
    {
      itemNo: '',
      itemName: '',
      idManageFlag: false,
      qtyPOOrigin: 1,
      lotNo: '',
      dateExpiration: '',
      dateShippingDeadline: '',
      enableMixedSorting: false,
      enableBarcodeAttachment: false,
      enableQuantityInspection: false,
      enableBubbleWrap: false,
      enableDoubleBubbleWrap: false,
      enablePutInBag: false,
      enableFlyerPrinting: false,
      enableAdvancePayment: false,
      enableBtoBReturn: false,
      enableSpecialIncidentalWork: false,
      enableCheckExpirationDate: false,
      enableRegisterItemSize: false,
    },
  ],
};

/**
 * Individual item type for arrival plan update form
 */
export interface UpdateArrivalPlanItemFormType {
  itemNo: string;
  itemName?: string;
  idManageFlag?: boolean;
  qtyPOOrigin: number | '';
  lotNo?: string;
  packageId?: string;
  dateExpiration?: string;
  dateShippingDeadline?: string;
  enableMixedSorting: boolean;
  enableBarcodeAttachment: boolean;
  enableQuantityInspection: boolean;
  enableBubbleWrap: boolean;
  enableDoubleBubbleWrap: boolean;
  enablePutInBag: boolean;
  enableFlyerPrinting: boolean;
  enableAdvancePayment: boolean;
  enableBtoBReturn: boolean;
  enableSpecialIncidentalWork: boolean;
  enableCheckExpirationDate: boolean;
  enableRegisterItemSize: boolean;
}

/**
 * Complete arrival plan update form type (single item only)
 */
export interface UpdateArrivalPlanFormType {
  dateDelivPromise: string;
  arrivalTransInvNo?: string;
  arrivalTransporterTypeCode: string;
  item: UpdateArrivalPlanItemFormType;
}

/**
 * Arrival plan registration schema
 */
export const createArrivalPlanSchema = (t: TFunction) => {
  return yup.object({
    dateDelivPromise: yup
      .string()
      .required(
        requiredMessage(t, 'arrival.create:form.basicInfo.dateDelivPromise.validation.required'),
      )
      .test(
        'future',
        t('arrival.create:form.basicInfo.dateDelivPromise.validation.future'),
        (value) => isDateStrictlyAfterToday(value),
      ),
    arrivalTransInvNo: optionalStringSchema(),
    arrivalTransporterTypeCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'arrival.create:form.basicInfo.arrivalTransporterTypeCode.validation.required',
        ),
      ),
    items: yup
      .array()
      .of(
        yup.object({
          itemNo: yup
            .string()
            .required(requiredMessage(t, 'arrival.create:form.items.itemNo.validation.required')),
          itemName: optionalStringSchema(),
          idManageFlag: yup.boolean().optional().default(false),
          qtyPOOrigin: yup
            .number()
            .transform(transformNumber)
            .typeError(
              requiredMessage(t, 'arrival.create:form.items.qtyPOOrigin.validation.required'),
            )
            .integer(t('arrival.create:form.items.qtyPOOrigin.validation.positive'))
            .positive(t('arrival.create:form.items.qtyPOOrigin.validation.positive'))
            .required(
              requiredMessage(t, 'arrival.create:form.items.qtyPOOrigin.validation.required'),
            ),
          lotNo: optionalStringSchema().test(
            'required-when-id-manage',
            requiredMessage(t, 'arrival.create:form.items.lotNo.validation.required'),
            function (value) {
              const { idManageFlag } = this.parent as { idManageFlag?: boolean };
              if (!idManageFlag) return true;
              return !!value && value.trim().length > 0;
            },
          ),
          dateExpiration: optionalStringSchema().test(
            'future',
            t('arrival.create:form.items.dateExpiration.validation.future'),
            (value) => isDateStrictlyAfterToday(value),
          ),
          dateShippingDeadline: optionalStringSchema().test(
            'future',
            t('arrival.create:form.items.dateShippingDeadline.validation.future'),
            (value) => isDateStrictlyAfterToday(value),
          ),
          enableMixedSorting: yup.boolean().required(),
          enableBarcodeAttachment: yup.boolean().required(),
          enableQuantityInspection: yup.boolean().required(),
          enableBubbleWrap: yup.boolean().required(),
          enableDoubleBubbleWrap: yup.boolean().required(),
          enablePutInBag: yup.boolean().required(),
          enableFlyerPrinting: yup.boolean().required(),
          enableAdvancePayment: yup.boolean().required(),
          enableBtoBReturn: yup.boolean().required(),
          enableSpecialIncidentalWork: yup.boolean().required(),
          enableCheckExpirationDate: yup
            .boolean()
            .required()
            .test(
              'exclusive-with-expiration',
              t('arrival.create:form.items.validation.expirationAndToggleExclusive'),
              function (value) {
                const { dateExpiration } = this.parent as { dateExpiration?: string };
                if (!value) return true;
                if (!dateExpiration || !String(dateExpiration).trim()) return true;
                return false;
              },
            ),
          enableRegisterItemSize: yup.boolean().required(),
        }),
      )
      .min(1, t('arrival.create:form.items.validation.minItems')),
  });
};

/**
 * Arrival plan update schema
 */
export const updateArrivalPlanSchema = (t: TFunction) => {
  return yup.object({
    dateDelivPromise: yup
      .string()
      .required(
        requiredMessage(t, 'arrival.create:form.basicInfo.dateDelivPromise.validation.required'),
      )
      .test(
        'future',
        t('arrival.create:form.basicInfo.dateDelivPromise.validation.future'),
        (value) => isDateStrictlyAfterToday(value),
      ),
    arrivalTransInvNo: optionalStringSchema(),
    arrivalTransporterTypeCode: yup
      .string()
      .required(
        requiredMessage(
          t,
          'arrival.create:form.basicInfo.arrivalTransporterTypeCode.validation.required',
        ),
      ),
    item: yup.object({
      itemNo: yup
        .string()
        .required(requiredMessage(t, 'arrival.create:form.items.itemNo.validation.required')),
      itemName: optionalStringSchema(),
      idManageFlag: yup.boolean().optional().default(false),
      qtyPOOrigin: yup
        .number()
        .transform(transformNumber)
        .typeError(requiredMessage(t, 'arrival.create:form.items.qtyPOOrigin.validation.required'))
        .integer(t('arrival.create:form.items.qtyPOOrigin.validation.positive'))
        .positive(t('arrival.create:form.items.qtyPOOrigin.validation.positive'))
        .required(requiredMessage(t, 'arrival.create:form.items.qtyPOOrigin.validation.required')),
      lotNo: optionalStringSchema().test(
        'required-when-id-manage',
        requiredMessage(t, 'arrival.create:form.items.lotNo.validation.required'),
        function (value) {
          const { idManageFlag } = this.parent as { idManageFlag?: boolean };
          if (!idManageFlag) return true;
          return !!value && value.trim().length > 0;
        },
      ),
      packageId: optionalStringSchema(),
      dateExpiration: optionalStringSchema().test(
        'future',
        t('arrival.create:form.items.dateExpiration.validation.future'),
        (value) => isDateStrictlyAfterToday(value),
      ),
      dateShippingDeadline: optionalStringSchema().test(
        'future',
        t('arrival.create:form.items.dateShippingDeadline.validation.future'),
        (value) => isDateStrictlyAfterToday(value),
      ),
      enableMixedSorting: yup.boolean().required(),
      enableBarcodeAttachment: yup.boolean().required(),
      enableQuantityInspection: yup.boolean().required(),
      enableBubbleWrap: yup.boolean().required(),
      enableDoubleBubbleWrap: yup.boolean().required(),
      enablePutInBag: yup.boolean().required(),
      enableFlyerPrinting: yup.boolean().required(),
      enableAdvancePayment: yup.boolean().required(),
      enableBtoBReturn: yup.boolean().required(),
      enableSpecialIncidentalWork: yup.boolean().required(),
      enableCheckExpirationDate: yup
        .boolean()
        .required()
        .test(
          'exclusive-with-expiration',
          t('arrival.create:form.items.validation.expirationAndToggleExclusive'),
          function (value) {
            const { dateExpiration } = this.parent as { dateExpiration?: string };
            if (!value) return true;
            if (!dateExpiration || !String(dateExpiration).trim()) return true;
            return false;
          },
        ),
      enableRegisterItemSize: yup.boolean().required(),
    }),
  });
};
