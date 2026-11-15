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
  LocationDotIcon,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import { t } from 'i18next';
import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Controller, type ControllerRenderProps, useWatch } from 'react-hook-form';
import { DeliveryInstructionDetailSectionId } from '.';
import { ORDER_TRANSPORTER_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import {
  COD_PAYMENT_METHOD_NAMES,
  JP_PREFECTURES,
  getCountryCodeOptions,
} from '../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { SearchUtil } from '../../../../utils/searchUtil';
import type { UpdateOrderFormType } from '../../../orders/form/order-update-form';
import { useEcCustomersQuery } from '../../../settings/deliveries/hooks';
import type { DeliveryInstructionDetailCustomerSectionProps } from './types';

const FormFieldError: FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

const DeliveryInstructionDetailCustomerSection: FC<
  DeliveryInstructionDetailCustomerSectionProps
> = ({
  control,
  onCopyToOrderer,
  setValue,
  setError,
  clearErrors,
  paymentMethodCode: propPaymentMethodCode,
  transporterCode: propTransporterCode,
  isReadOnly,
}) => {
  const readOnly = Boolean(isReadOnly);
  const [selectedEcCustomerCode, setSelectedEcCustomerCode] = useState<string>('');
  const hasInitialSyncedRef = useRef(false);
  const { data: ecCustomersData, isLoading: isLoadingEcCustomers } = useEcCustomersQuery({
    offset: 0,
    limit: 5000,
  });
  const ecCustomers = ecCustomersData?.ecCustomers ?? [];

  const formShippingName = useWatch({ control, name: 'shippingName' });
  const formShippingZipCode = useWatch({ control, name: 'shippingZipCode' });

  useEffect(() => {
    if (hasInitialSyncedRef.current || ecCustomers.length === 0) return;
    const name = (formShippingName ?? '').trim();
    const zip = (formShippingZipCode ?? '').replace(/-/g, '').trim();
    if (!name && !zip) return;
    hasInitialSyncedRef.current = true;
    const match = ecCustomers.find((c) => {
      const cZip = (c.zipCode ?? '').replace(/-/g, '').trim();
      return (c.name ?? '').trim() === name && cZip === zip;
    });
    if (match) {
      setSelectedEcCustomerCode(match.ecCustomerCode);
    }
  }, [ecCustomers, formShippingName, formShippingZipCode]);

  const isOverseas = useWatch({ control, name: 'toOverseas' });
  const formPaymentMethodCode = useWatch({ control, name: 'paymentMethodCode' });
  const formTransporterCode = useWatch({ control, name: 'transporterCode' });
  const effectivePaymentMethod = formPaymentMethodCode ?? propPaymentMethodCode;
  const effectiveTransporter = formTransporterCode ?? propTransporterCode;
  const { paymentMethods } = usePaymentMethods();

  const applySelectedEcCustomer = (ecCustomerCode: string) => {
    const selected = ecCustomers.find((c) => c.ecCustomerCode === ecCustomerCode);
    if (!selected) return;
    setValue('shippingName', selected.name ?? '', { shouldDirty: true, shouldValidate: true });
    setValue('shippingNamePhonetic', '', { shouldDirty: true, shouldValidate: true });
    setValue('shippingZipCode', selected.zipCode ?? '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingPrefName', selected.prefName ?? '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingAddress1', selected.address1 ?? '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingAddress2', selected.address2 ?? '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingAddress3', selected.address3 ?? '', {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingPhone', selected.phone ?? '', { shouldDirty: true, shouldValidate: true });
    setValue('shippingFax', selected.eMail ?? '', { shouldDirty: true, shouldValidate: true });
  };

  const handleSelectEcCustomer = (value: string) => {
    setSelectedEcCustomerCode(value);
    applySelectedEcCustomer(value);
  };

  const handleSearchAddressByZipCode = async (type: 'order' | 'shipping', zipCode: string) => {
    if (readOnly) return;
    const normalized = zipCode.replace(/-/g, '').trim();
    if (normalized.length !== 7) return;

    const prefix = type === 'order' ? 'order' : 'shipping';
    const zipFieldName = type === 'order' ? 'orderZipCode' : 'shippingZipCode';

    const zipcloudRes = await SearchUtil.searchAddressByZipcloud(normalized);
    if (zipcloudRes) {
      setValue(`${prefix}PrefName`, zipcloudRes.address1);
      setValue(`${prefix}Address1`, zipcloudRes.address2);
      setValue(`${prefix}Address2`, zipcloudRes.address3);
    }

    const paymentMethodName =
      paymentMethods.find((pm) => pm.code === effectivePaymentMethod)?.name ?? '';
    const isCod = COD_PAYMENT_METHOD_NAMES.some((name) => paymentMethodName.includes(name));
    const isSagawa = effectiveTransporter === ORDER_TRANSPORTER_CODE.SAGAWA_HIKYAKU;
    try {
      await SearchUtil.searchAddressByZipCode({ zipCode: normalized, isCod, isSagawa });
      clearErrors(zipFieldName);
    } catch {
      setError(zipFieldName, {
        type: 'manual',
        message: t('order.update:form.customerSection.shippingZipCode.validation.zipCheckFailed'),
      });
    }
  };

  return (
    <AccordionItem value={DeliveryInstructionDetailSectionId.CUSTOMER}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('delivery.detail:customerSection.title')}
          <HintTooltipAuto i18nKey="delivery.detail:customerSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="my-4 space-y-8">
          <div className="flex flex-col gap-4">
            <Button type="button" variant="outline" asChild className="w-fit text-sm">
              <Link to={PageDef[PageEnum.SETTINGS_DELIVERIES_CREATE].path} preload={false}>
                <LocationDotIcon className="h-4 w-4" />
                {t('setting.deliveries:title')}
              </Link>
            </Button>
            <div className="max-w-md">
              <Label htmlFor="ecCustomerCode" className="text-base">
                {t('delivery.detail:customerSection.ecCustomerSelector.label')}
              </Label>
              <Select
                value={selectedEcCustomerCode}
                onValueChange={handleSelectEcCustomer}
                disabled={isLoadingEcCustomers}
              >
                <SelectTrigger id="ecCustomerCode" className="mt-1.5 bg-white w-full">
                  <SelectValue
                    placeholder={t(
                      'delivery.detail:customerSection.ecCustomerSelector.placeholder',
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {ecCustomers.map((customer) => (
                    <SelectItem key={customer.ecCustomerCode} value={customer.ecCustomerCode}>
                      {customer.name ?? customer.ecCustomerCode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {isOverseas ? (
            <OverseasForm
              control={control}
              onCopyToOrderer={onCopyToOrderer}
              onBlurZipCode={handleSearchAddressByZipCode}
              readOnly={readOnly}
            />
          ) : (
            <DomesticForm
              control={control}
              onCopyToOrderer={onCopyToOrderer}
              onBlurZipCode={handleSearchAddressByZipCode}
              readOnly={readOnly}
            />
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default DeliveryInstructionDetailCustomerSection;

const DomesticForm: FC<{
  control: DeliveryInstructionDetailCustomerSectionProps['control'];
  onCopyToOrderer: () => void;
  onBlurZipCode: (orderType: 'order' | 'shipping', zipCode: string) => Promise<void>;
  readOnly?: boolean;
}> = ({ control, onCopyToOrderer, onBlurZipCode, readOnly }) => {
  return (
    <fieldset disabled={readOnly} className="space-y-8 border-0 p-0 m-0 min-w-0">
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
        <div className="flex items-center justify-between md:col-span-4">
          <h3 className="font-medium text-gray-700">
            <span className="inline-flex items-center gap-1">
              {t('delivery.detail:customerSection.deliveryInfo.title')}
              <HintTooltipAuto i18nKey="delivery.detail:customerSection.deliveryInfo.title" />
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
                {t('delivery.detail:customerSection.shippingName.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingName"
                placeholder={t('delivery.detail:customerSection.shippingName.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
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
                  {t('delivery.detail:customerSection.shippingNamePhonetic.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingNamePhonetic.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingNamePhonetic"
                placeholder={t('delivery.detail:customerSection.shippingNamePhonetic.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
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
                {t('delivery.detail:customerSection.shippingZipCode.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingZipCode"
                placeholder={t('delivery.detail:customerSection.shippingZipCode.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={() => {
                  onBlurZipCode('shipping', field.value ?? '');
                }}
                disabled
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
                {t('delivery.detail:customerSection.shippingPrefName.domestic.label')}
              </Label>
              <Combobox
                aria-invalid={!!fieldState.error}
                name="shippingPrefName"
                placeholder={t(
                  'delivery.detail:customerSection.shippingPrefName.domestic.placeholder',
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
                disabled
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
                {t('delivery.detail:customerSection.shippingAddress1.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingAddress1"
                placeholder={t('delivery.detail:customerSection.shippingAddress1.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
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
                  {t('delivery.detail:customerSection.shippingAddress2.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingAddress2.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingAddress2"
                placeholder={t('delivery.detail:customerSection.shippingAddress2.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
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
                  {t('delivery.detail:customerSection.shippingAddress3.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingAddress3.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingAddress3"
                placeholder={t('delivery.detail:customerSection.shippingAddress3.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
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
                {t('delivery.detail:customerSection.shippingPhone.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingPhone"
                type="tel"
                placeholder={t('delivery.detail:customerSection.shippingPhone.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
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
                {t('delivery.detail:customerSection.shippingEMail.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingFax"
                type="tel"
                placeholder={t('delivery.detail:customerSection.shippingFax.placeholder')}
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
                  {t('delivery.detail:customerSection.shippingCompanyName.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingCompanyName.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shippingCompanyName"
                placeholder={t('delivery.detail:customerSection.shippingCompanyName.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
      </div>

      <div className="space-y-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => !readOnly && onCopyToOrderer()}
          disabled={readOnly}
          className="w-fit"
        >
          <ClipboardAddIcon className="mr-2 h-4 w-4" />
          {t('delivery.detail:customerSection.copyToOrderer')}
        </Button>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
        <div className="flex items-center justify-between md:col-span-4">
          <h3 className="font-medium text-gray-700">
            <span className="inline-flex items-center gap-1">
              {t('delivery.detail:customerSection.ordererInfo.title')}
              <HintTooltipAuto i18nKey="delivery.detail:customerSection.ordererInfo.title" />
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
                {t('delivery.detail:customerSection.orderName.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderName"
                placeholder={t('delivery.detail:customerSection.orderName.placeholder')}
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
                  {t('delivery.detail:customerSection.orderNamePhonetic.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderNamePhonetic.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderNamePhonetic"
                placeholder={t('delivery.detail:customerSection.orderNamePhonetic.placeholder')}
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
                {t('delivery.detail:customerSection.orderZipCode.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderZipCode"
                placeholder={t('delivery.detail:customerSection.orderZipCode.placeholder')}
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
                {t('delivery.detail:customerSection.orderPrefName.domestic.label')}
              </Label>
              <Combobox
                aria-invalid={!!fieldState.error}
                name="orderPrefName"
                placeholder={t(
                  'delivery.detail:customerSection.orderPrefName.domestic.placeholder',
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
                {t('delivery.detail:customerSection.orderAddress1.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderAddress1"
                placeholder={t('delivery.detail:customerSection.orderAddress1.placeholder')}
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
                  {t('delivery.detail:customerSection.orderAddress2.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderAddress2.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderAddress2"
                placeholder={t('delivery.detail:customerSection.orderAddress2.placeholder')}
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
                  {t('delivery.detail:customerSection.orderAddress3.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderAddress3.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderAddress3"
                placeholder={t('delivery.detail:customerSection.orderAddress3.placeholder')}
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
                {t('delivery.detail:customerSection.orderPhone.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderPhone"
                type="tel"
                placeholder={t('delivery.detail:customerSection.orderPhone.placeholder')}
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
                  {t('delivery.detail:customerSection.orderFax.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderFax.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderFax"
                type="tel"
                placeholder={t('delivery.detail:customerSection.orderFax.placeholder')}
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
                  {t('delivery.detail:customerSection.orderEMail.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderEMail.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="orderEMail"
                type="email"
                placeholder={t('delivery.detail:customerSection.shippingEMail.placeholder')}
                value={field.value ?? ''}
                onChange={field.onChange}
                disabled
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
      </div>
    </fieldset>
  );
};

const OverseasForm: FC<{
  control: DeliveryInstructionDetailCustomerSectionProps['control'];
  onCopyToOrderer: () => void;
  onBlurZipCode: (orderType: 'order' | 'shipping', zipCode: string) => Promise<void>;
  readOnly?: boolean;
}> = ({ control, onCopyToOrderer, onBlurZipCode, readOnly }) => {
  const countryCodeOptions = getCountryCodeOptions(t);
  const handleComboboxChange = (
    field: ControllerRenderProps<UpdateOrderFormType, 'shippingCountryCode'>,

    value: string,
  ) => {
    field.onChange(value);
  };

  return (
    <fieldset disabled={readOnly} className="space-y-8 border-0 p-0 m-0 min-w-0">
      <div className="space-y-8">
        <div className="grid w-full gap-4 md:grid-cols-4">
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
                  {t('delivery.detail:customerSection.shippingCountryCode.label')}
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  placeholder={t('delivery.detail:customerSection.shippingCountryCode.placeholder')}
                  name="shippingCountryCode"
                  value={field.value || ''}
                  onValueChange={(value) => handleComboboxChange(field, value)}
                  options={countryCodeOptions}
                  className="w-full mt-1"
                  emptyMessage={t(
                    'delivery.detail:customerSection.shippingCountryCode.placeholder',
                  )}
                  disabled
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
                  {t('delivery.detail:customerSection.shippingName.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingName"
                  placeholder={t('delivery.detail:customerSection.shippingName.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
                  {t('delivery.detail:customerSection.shippingZipCode.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingZipCode"
                  placeholder={t('delivery.detail:customerSection.shippingZipCode.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  onBlur={() => {
                    onBlurZipCode('shipping', field.value ?? '');
                  }}
                  disabled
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
                  {t('delivery.detail:customerSection.shippingPrefName.overseas.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingPrefName"
                  placeholder={t(
                    'delivery.detail:customerSection.shippingPrefName.overseas.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
                  {t('delivery.detail:customerSection.shippingAddress1.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress1"
                  placeholder={t('delivery.detail:customerSection.shippingAddress1.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
                    {t('delivery.detail:customerSection.shippingAddress2.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingAddress2.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress2"
                  placeholder={t('delivery.detail:customerSection.shippingAddress2.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
                    {t('delivery.detail:customerSection.shippingAddress3.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingAddress3.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingAddress3"
                  placeholder={t('delivery.detail:customerSection.shippingAddress3.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
                  {t('delivery.detail:customerSection.shippingPhone.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingPhone"
                  type="tel"
                  placeholder={t('delivery.detail:customerSection.shippingPhone.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
                  {t('delivery.detail:customerSection.shippingEMail.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingFax"
                  type="tel"
                  placeholder={t('delivery.detail:customerSection.shippingFax.placeholder')}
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
                    {t('delivery.detail:customerSection.shippingCompanyName.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.shippingCompanyName.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shippingCompanyName"
                  placeholder={t('delivery.detail:customerSection.shippingCompanyName.placeholder')}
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
            <Button
              type="button"
              variant="outline"
              onClick={() => !readOnly && onCopyToOrderer()}
              disabled={readOnly}
              className="w-fit"
            >
              <ClipboardAddIcon className="mr-2 h-4 w-4" />
              {t('delivery.detail:customerSection.copyToOrderer')}
            </Button>
          </div>
          <div className="md:col-span-4">
            <h3 className="font-medium text-gray-700">
              <span className="inline-flex items-center gap-1">
                {t('delivery.detail:customerSection.ordererInfo.title')}
                <HintTooltipAuto i18nKey="delivery.detail:customerSection.ordererInfo.title" />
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
                  {t('delivery.detail:customerSection.orderName.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderName"
                  placeholder={t('delivery.detail:customerSection.orderName.placeholder')}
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
                  {t('delivery.detail:customerSection.orderZipCode.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderZipCode"
                  placeholder={t('delivery.detail:customerSection.orderZipCode.placeholder')}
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
                  {t('delivery.detail:customerSection.orderPrefName.overseas.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderPrefName"
                  placeholder={t(
                    'delivery.detail:customerSection.orderPrefName.overseas.placeholder',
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
                  {t('delivery.detail:customerSection.orderAddress1.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress1"
                  placeholder={t('delivery.detail:customerSection.orderAddress1.placeholder')}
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
                    {t('delivery.detail:customerSection.orderAddress2.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderAddress2.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress2"
                  placeholder={t('delivery.detail:customerSection.orderAddress2.placeholder')}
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
                    {t('delivery.detail:customerSection.orderAddress3.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderAddress3.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderAddress3"
                  placeholder={t('delivery.detail:customerSection.orderAddress3.placeholder')}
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
                  {t('delivery.detail:customerSection.orderPhone.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderPhone"
                  type="tel"
                  placeholder={t('delivery.detail:customerSection.orderPhone.placeholder')}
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
                    {t('delivery.detail:customerSection.orderFax.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderFax.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderFax"
                  type="tel"
                  placeholder={t('delivery.detail:customerSection.orderFax.placeholder')}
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
                    {t('delivery.detail:customerSection.orderEMail.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:customerSection.orderEMail.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="orderEMail"
                  type="email"
                  placeholder={t('delivery.detail:customerSection.shippingEMail.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled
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
