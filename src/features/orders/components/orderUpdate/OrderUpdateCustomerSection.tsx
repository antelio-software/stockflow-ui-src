import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  ClipboardAddIcon,
  Combobox,
  Input,
  Label,
  ToggleButton,
} from '@acme/design-system';
import { t } from 'i18next';
import type { FC } from 'react';
import {
  Controller,
  type ControllerRenderProps,
  type UseFormClearErrors,
  type UseFormSetError,
  type UseFormSetValue,
  useWatch,
} from 'react-hook-form';
import { OrderUpdateSectionId } from '.';
import { ORDER_TRANSPORTER_CODE } from '../../../../shared/constants/const';
import {
  COD_PAYMENT_METHOD_NAMES,
  JP_PREFECTURES,
  getCountryCodeOptions,
} from '../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { getErrorIdFromApiError, isApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import type { UpdateOrderFormType } from '../../form/order-update-form';
import type { OrderUpdateSectionProps } from './types';

const FormFieldError: FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

const OrderUpdateCustomerSection: FC<
  OrderUpdateSectionProps & {
    onCopyToOrderer: () => void;
    setValue: UseFormSetValue<UpdateOrderFormType>;
    setError: UseFormSetError<UpdateOrderFormType>;
    clearErrors: UseFormClearErrors<UpdateOrderFormType>;
  }
> = ({ control, onCopyToOrderer, setValue, setError, clearErrors, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  const isOverseas = useWatch({ control, name: 'toOverseas' });
  const paymentMethodCode = useWatch({ control, name: 'paymentMethodCode' });
  const transporterCode = useWatch({ control, name: 'transporterCode' });
  const shippingAddress1 = useWatch({ control, name: 'shippingAddress1' });
  const orderAddress1 = useWatch({ control, name: 'orderAddress1' });
  const { paymentMethods } = usePaymentMethods();
  const toggleOptions = [
    {
      value: 'domestic',
      label: t('order.update:form.customerSection.toggle.domestic'),
    },
    {
      value: 'overseas',
      label: t('order.update:form.customerSection.toggle.overseas'),
    },
  ] as [{ value: string; label: string }, { value: string; label: string }];

  const handleSearchAddressByZipCode = async (type: 'order' | 'shipping', zipCode: string) => {
    if (readOnly) return;
    const normalized = zipCode.replace(/-/g, '').trim();
    if (normalized.length !== 7) return;

    const prefix = type === 'order' ? 'order' : 'shipping';
    const hasManualAddressInput =
      type === 'order' ? Boolean(orderAddress1?.trim()) : Boolean(shippingAddress1?.trim());

    const zipcloudRes = await SearchUtil.searchAddressByZipcloud(normalized);
    if (zipcloudRes && !hasManualAddressInput) {
      setValue(`${prefix}PrefName`, zipcloudRes.address1);
      setValue(
        `${prefix}Address1`,
        [zipcloudRes.address2, zipcloudRes.address3].filter(Boolean).join(''),
      );
      setValue(`${prefix}Address2`, '');
      setValue(`${prefix}Address3`, '');
    }
    if (type !== 'shipping') {
      return;
    }

    const paymentMethodName =
      paymentMethods.find((pm) => pm.code === paymentMethodCode)?.name ?? '';
    const isCod = COD_PAYMENT_METHOD_NAMES.some((name) => paymentMethodName.includes(name));
    const isSagawa = transporterCode === ORDER_TRANSPORTER_CODE.SAGAWA_HIKYAKU;
    try {
      await SearchUtil.searchAddressByZipCode({ zipCode: normalized, isCod, isSagawa });
      clearErrors('shippingZipCode');
    } catch (err) {
      let message = null;
      if (getErrorIdFromApiError(err) === 'MASTER_002') {
        message = t('order.create:form.zipErrorDialog.messageCodNotSupported');
      } else if (isApiError(err) && err.status === 404) {
        message = t('order.create:form.zipErrorDialog.messageNotFound');
      }
      if (message != null) {
        setError('shippingZipCode', {
          type: 'manual',
          message,
        });
      }
    }
  };

  return (
    <AccordionItem value={OrderUpdateSectionId.CUSTOMER}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('order.update:form.customerSection.title')}
          <HintTooltipAuto i18nKey="order.update:form.customerSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="my-4 space-y-8">
          <div className="flex justify-center">
            <Controller
              name="toOverseas"
              control={control}
              render={({ field }) => (
                <ToggleButton
                  options={toggleOptions}
                  value={field.value ? 'overseas' : 'domestic'}
                  onValueChange={(value) =>
                    readOnly ? undefined : field.onChange(value === 'overseas')
                  }
                />
              )}
            />
          </div>
          {isOverseas ? (
            <OverseasForm
              control={control}
              onCopyToOrderer={onCopyToOrderer}
              onBlurZipCode={async () => {}}
              isReadOnly={readOnly}
            />
          ) : (
            <DomesticForm
              control={control}
              onCopyToOrderer={onCopyToOrderer}
              onBlurZipCode={handleSearchAddressByZipCode}
              isReadOnly={readOnly}
            />
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default OrderUpdateCustomerSection;

const DomesticForm: FC<{
  control: OrderUpdateSectionProps['control'];
  onCopyToOrderer: () => void;
  onBlurZipCode: (orderType: 'order' | 'shipping', zipCode: string) => Promise<void>;
  isReadOnly?: boolean;
}> = ({ control, onCopyToOrderer, onBlurZipCode, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  return (
    <fieldset disabled={readOnly} className="space-y-8 border-0 p-0 m-0 min-w-0">
      <div className="space-y-8">
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
          <div className="flex items-center justify-between md:col-span-4">
            <h3 className="font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.update:form.customerSection.deliveryInfo.title')}
                <HintTooltipAuto i18nKey="order.update:form.customerSection.deliveryInfo.title" />
              </span>
            </h3>
          </div>

          {}
          <Controller
            name="shippingName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingName.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingName.label"
                      fallbackHintKey="shippingName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingName"
                  placeholder={t('order.update:form.customerSection.shippingName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingNamePhonetic"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingNamePhonetic" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingNamePhonetic.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingNamePhonetic.label"
                      fallbackHintKey="shippingNamePhonetic"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingNamePhonetic"
                  placeholder={t('order.update:form.customerSection.shippingNamePhonetic.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingZipCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-1">
                <Label htmlFor="shippingZipCode" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingZipCode.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingZipCode.label"
                      fallbackHintKey="shippingZipCode"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingZipCode"
                  placeholder={t('order.update:form.customerSection.shippingZipCode.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={() => {
                    onBlurZipCode('shipping', field.value ?? '');
                  }}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingPrefName"
            control={control}
            render={({ field, fieldState }) => (
              <div>
                <Label htmlFor="shippingPrefName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingPrefName.domestic.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingPrefName.domestic.label"
                      fallbackHintKey="shippingPrefName"
                    />
                  </span>
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  name="shippingPrefName"
                  disabled={readOnly}
                  placeholder={t(
                    'order.update:form.customerSection.shippingPrefName.domestic.placeholder',
                  )}
                  value={field.value ?? ''}
                  onValueChange={(value) => {
                    field.onChange(value);
                  }}
                  options={JP_PREFECTURES.map((prefecture) => ({
                    value: prefecture,
                    label: prefecture,
                  }))}
                  className="w-full"
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingAddress1"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4 md:col-start-1">
                <Label htmlFor="shippingAddress1" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingAddress1.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingAddress1.label"
                      fallbackHintKey="shippingAddress1"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress1"
                  placeholder={t('order.update:form.customerSection.shippingAddress1.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingAddress2"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="shippingAddress2" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingAddress2.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingAddress2.label"
                      fallbackHintKey="shippingAddress2"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress2"
                  placeholder={t('order.update:form.customerSection.shippingAddress2.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingAddress3"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="shippingAddress3" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingAddress3.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.shippingAddress3.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress3"
                  placeholder={t('order.update:form.customerSection.shippingAddress3.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingPhone"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingPhone" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingPhone.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingPhone.label"
                      fallbackHintKey="shippingPhone"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingPhone"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.shippingPhone.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingFax"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingFax" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingFax.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.shippingFax.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingFax"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.shippingFax.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingCompanyName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingCompanyName" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingCompanyName.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.shippingCompanyName.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingCompanyName"
                  placeholder={t(
                    'order.update:form.customerSection.shippingCompanyName.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
        </div>

        <div className="space-y-4">
          <Button type="button" variant="outline" onClick={onCopyToOrderer} className="w-fit">
            <ClipboardAddIcon className="mr-2 h-4 w-4" />
            {t('order.update:form.customerSection.copyToOrderer')}
          </Button>
        </div>

        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
          <div className="flex items-center justify-between md:col-span-4">
            <h3 className="font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.update:form.customerSection.ordererInfo.title')}
                <HintTooltipAuto i18nKey="order.update:form.customerSection.ordererInfo.title" />
              </span>
            </h3>
          </div>

          {}
          <Controller
            name="orderName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderName.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderName.label"
                      fallbackHintKey="orderName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderName"
                  placeholder={t('order.update:form.customerSection.orderName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderNamePhonetic"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderNamePhonetic" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderNamePhonetic.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderNamePhonetic.label"
                      fallbackHintKey="orderNamePhonetic"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderNamePhonetic"
                  placeholder={t('order.update:form.customerSection.orderNamePhonetic.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderZipCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="orderZipCode" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderZipCode.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderZipCode.label"
                      fallbackHintKey="orderZipCode"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderZipCode"
                  placeholder={t('order.update:form.customerSection.orderZipCode.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={() => {
                    onBlurZipCode('order', field.value ?? '');
                  }}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderPrefName"
            control={control}
            render={({ field, fieldState }) => (
              <div>
                <Label htmlFor="orderPrefName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderPrefName.domestic.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderPrefName.domestic.label"
                      fallbackHintKey="orderPrefName"
                    />
                  </span>
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  name="orderPrefName"
                  disabled={readOnly}
                  placeholder={t(
                    'order.update:form.customerSection.orderPrefName.domestic.placeholder',
                  )}
                  value={field.value ?? ''}
                  onValueChange={(value) => {
                    field.onChange(value);
                  }}
                  options={JP_PREFECTURES.map((prefecture) => ({
                    value: prefecture,
                    label: prefecture,
                  }))}
                  className="w-full"
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderAddress1"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="orderAddress1" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderAddress1.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderAddress1.label"
                      fallbackHintKey="orderAddress1"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress1"
                  placeholder={t('order.update:form.customerSection.orderAddress1.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderAddress2"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="orderAddress2" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderAddress2.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderAddress2.label"
                      fallbackHintKey="orderAddress2"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress2"
                  placeholder={t('order.update:form.customerSection.orderAddress2.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderAddress3"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="orderAddress3" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderAddress3.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.orderAddress3.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress3"
                  placeholder={t('order.update:form.customerSection.orderAddress3.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderPhone"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderPhone" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderPhone.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderPhone.label"
                      fallbackHintKey="orderPhone"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderPhone"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.orderPhone.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderFax"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderFax" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderFax.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.orderFax.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderFax"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.orderFax.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderEMail"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderEMail" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderEMail.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderEMail.label"
                      fallbackHintKey="orderEMail"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderEMail"
                  type="email"
                  placeholder={t('order.update:form.customerSection.orderEMail.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderCompanyName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderCompanyName" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderCompanyName.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.orderCompanyName.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderCompanyName"
                  placeholder={t('order.update:form.customerSection.orderCompanyName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
        </div>
      </div>
    </fieldset>
  );
};

const OverseasForm: FC<{
  control: OrderUpdateSectionProps['control'];
  onCopyToOrderer: () => void;
  onBlurZipCode: (orderType: 'order' | 'shipping', zipCode: string) => Promise<void>;
  isReadOnly?: boolean;
}> = ({ control, onCopyToOrderer, onBlurZipCode, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  const countryCodeOptions = getCountryCodeOptions(t);
  const handleComboboxChange = (
    field: ControllerRenderProps<UpdateOrderFormType, 'shippingCountryCode'>,

    value: string,
  ) => {
    if (readOnly) return;
    field.onChange(value);
  };

  return (
    <fieldset disabled={readOnly} className="space-y-8 border-0 p-0 m-0 min-w-0">
      <div className="space-y-8">
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
          <div className="flex items-center justify-between md:col-span-4">
            <h3 className="font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.update:form.customerSection.deliveryInfo.title')}
                <HintTooltipAuto i18nKey="order.update:form.customerSection.deliveryInfo.title" />
              </span>
            </h3>
          </div>

          {}
          <Controller
            name="shippingCountryCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-1">
                <Label htmlFor="shippingCountryCode" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('order.update:form.customerSection.shippingCountryCode.label')}
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  placeholder={t(
                    'order.update:form.customerSection.shippingCountryCode.placeholder',
                  )}
                  name="shippingCountryCode"
                  value={field.value || ''}
                  onValueChange={(value) => handleComboboxChange(field, value)}
                  options={countryCodeOptions}
                  className="w-full mt-1"
                  emptyMessage={t(
                    'order.update:form.customerSection.shippingCountryCode.placeholder',
                  )}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2 md:col-start-1">
                <Label htmlFor="shippingName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingName.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingName.label"
                      fallbackHintKey="shippingName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingName"
                  placeholder={t('order.update:form.customerSection.shippingName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingZipCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-1 md:col-start-1">
                <Label htmlFor="shippingZipCode" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingZipCode.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingZipCode.label"
                      fallbackHintKey="shippingZipCode"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingZipCode"
                  placeholder={t('order.update:form.customerSection.shippingZipCode.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={() => {
                    onBlurZipCode('shipping', field.value ?? '');
                  }}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingPrefName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-1">
                <Label htmlFor="shippingPrefName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingPrefName.overseas.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingPrefName.overseas.label"
                      fallbackHintKey="shippingPrefName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingPrefName"
                  placeholder={t(
                    'order.update:form.customerSection.shippingPrefName.overseas.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingAddress1"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="shippingAddress1" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingAddress1.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingAddress1.label"
                      fallbackHintKey="shippingAddress1"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress1"
                  placeholder={t('order.update:form.customerSection.shippingAddress1.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingAddress2"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="shippingAddress2" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingAddress2.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingAddress2.label"
                      fallbackHintKey="shippingAddress2"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress2"
                  placeholder={t('order.update:form.customerSection.shippingAddress2.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingAddress3"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4">
                <Label htmlFor="shippingAddress3" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingAddress3.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.shippingAddress3.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress3"
                  placeholder={t('order.update:form.customerSection.shippingAddress3.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingPhone"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingPhone" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingPhone.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.shippingPhone.label"
                      fallbackHintKey="shippingPhone"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingPhone"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.shippingPhone.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingFax"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingFax" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingFax.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.shippingFax.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingFax"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.shippingFax.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="shippingCompanyName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="shippingCompanyName" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.shippingCompanyName.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.shippingCompanyName.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingCompanyName"
                  placeholder={t(
                    'order.update:form.customerSection.shippingCompanyName.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
        </div>

        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
          <div className="md:col-span-4">
            <Button type="button" variant="outline" onClick={onCopyToOrderer} className="w-fit">
              <ClipboardAddIcon className="mr-2 h-4 w-4" />
              {t('order.update:form.customerSection.copyToOrderer')}
            </Button>
          </div>
          <div className="md:col-span-4">
            <h3 className="font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('order.update:form.customerSection.ordererInfo.title')}
                <HintTooltipAuto i18nKey="order.update:form.customerSection.ordererInfo.title" />
              </span>
            </h3>
          </div>

          {}
          <Controller
            name="orderName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2 md:col-start-1">
                <Label htmlFor="orderName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderName.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderName.label"
                      fallbackHintKey="orderName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderName"
                  placeholder={t('order.update:form.customerSection.orderName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderZipCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-1 md:col-start-1">
                <Label htmlFor="orderZipCode" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderZipCode.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderZipCode.label"
                      fallbackHintKey="orderZipCode"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderZipCode"
                  placeholder={t('order.update:form.customerSection.orderZipCode.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={() => {
                    onBlurZipCode('order', field.value ?? '');
                  }}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderPrefName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-1">
                <Label htmlFor="orderPrefName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderPrefName.overseas.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderPrefName.overseas.label"
                      fallbackHintKey="orderPrefName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderPrefName"
                  placeholder={t(
                    'order.update:form.customerSection.orderPrefName.overseas.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderAddress1"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4 md:col-start-1">
                <Label htmlFor="orderAddress1" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderAddress1.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderAddress1.label"
                      fallbackHintKey="orderAddress1"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress1"
                  placeholder={t('order.update:form.customerSection.orderAddress1.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderAddress2"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4 md:col-start-1">
                <Label htmlFor="orderAddress2" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderAddress2.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderAddress2.label"
                      fallbackHintKey="orderAddress2"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress2"
                  placeholder={t('order.update:form.customerSection.orderAddress2.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderAddress3"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-4 md:col-start-1">
                <Label htmlFor="orderAddress3" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderAddress3.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.orderAddress3.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress3"
                  placeholder={t('order.update:form.customerSection.orderAddress3.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderPhone"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderPhone" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderPhone.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderPhone.label"
                      fallbackHintKey="orderPhone"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderPhone"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.orderPhone.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderFax"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderFax" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderFax.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.orderFax.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderFax"
                  type="tel"
                  placeholder={t('order.update:form.customerSection.orderFax.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderEMail"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderEMail" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderEMail.label')}
                    <HintTooltipAuto
                      i18nKey="order.update:form.customerSection.orderEMail.label"
                      fallbackHintKey="orderEMail"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderEMail"
                  type="email"
                  placeholder={t('order.update:form.customerSection.orderEMail.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />

          {}
          <Controller
            name="orderCompanyName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col md:col-span-2">
                <Label htmlFor="orderCompanyName" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.customerSection.orderCompanyName.label')}
                    <HintTooltipAuto i18nKey="order.update:form.customerSection.orderCompanyName.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderCompanyName"
                  placeholder={t('order.update:form.customerSection.orderCompanyName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
        </div>
      </div>
    </fieldset>
  );
};
