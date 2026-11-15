import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Combobox,
  HintCircleFilledIcon,
  HintTooltip,
  Input,
  Label,
  LocationDotIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import { t } from 'i18next';
import { type FC, useMemo } from 'react';
import { Controller, type UseFormSetValue } from 'react-hook-form';

import type { DeliveryCreateSectionId } from '.';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { JP_PREFECTURES } from '../../../../shared/constants/ui';
import { FormFieldError } from '../../../../shared/parts/FormFieldError';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useEcCustomersQuery } from '../../../settings/deliveries/hooks';
import type { CreateDeliveryFormType } from '../../form/create-delivery-form';
import type { SectionProps } from './types';

interface Props extends SectionProps {
  sectionId: DeliveryCreateSectionId;
  setValue: UseFormSetValue<CreateDeliveryFormType>;
}

const DeliveryCreateCustomerSection: FC<Props> = ({ control, sectionId, setValue }) => {
  const { data, isLoading } = useEcCustomersQuery({
    offset: 0,
    limit: 5000,
  });
  const ecCustomers = data?.ecCustomers ?? [];

  const ecCustomerOptions = useMemo(
    () =>
      ecCustomers.map((customer) => ({
        value: customer.ecCustomerCode,
        label: customer.name ?? customer.ecCustomerCode,
      })),
    [ecCustomers],
  );

  const applySelectedCustomer = (ecCustomerCode: string) => {
    const selected = ecCustomers.find((customer) => customer.ecCustomerCode === ecCustomerCode);
    setValue('shippingName', selected?.name ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingNamePhonetic', undefined, { shouldDirty: true, shouldValidate: true });
    setValue('shippingZipCode', selected?.zipCode ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingPrefName', selected?.prefName ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingAddress1', selected?.address1 ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingAddress2', selected?.address2 ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingAddress3', selected?.address3 ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingPhone', selected?.phone ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('shippingEMail', selected?.eMail ?? undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <AccordionItem value={sectionId}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <div className="flex flex-col items-start">
          <span className="flex items-center gap-1">
            {t('delivery.create:sections.customer.title')}
            <Popover>
              <PopoverTrigger asChild>
                <span
                  className="inline-flex items-center"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <HintCircleFilledIcon className="h-4 w-4 text-gray-300" />
                </span>
              </PopoverTrigger>
              <PopoverContent className="w-72" side="bottom" align="start">
                <div className="space-y-2 text-sm text-gray-700">
                  <p className="whitespace-pre-line">
                    {}
                    {/* {t('hint-tooltip:ecCustomerCode.linkLabel')} */}
                  </p>
                  <a
                    href={t('hint-tooltip:ecCustomerCode.linkUrl')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {}
                    {/* {t('hint-tooltip:ecCustomerCode.linkLabel')} */}
                  </a>
                </div>
              </PopoverContent>
            </Popover>
          </span>
          <p className="mt-1 text-sm text-gray-500 font-normal">
            {t('delivery.create:sections.customer.description')}
          </p>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-10 py-4">
          <Button type="button" variant="outline" asChild>
            <Link to={PageDef[PageEnum.SETTINGS_DELIVERIES_CREATE].path} preload={false}>
              <LocationDotIcon />
              {t('setting.deliveries:title')}
            </Link>
          </Button>
          <Controller
            name="ecCustomerCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="md:w-1/2">
                <Label htmlFor="ecCustomerCode" className="text-base flex items-center gap-1">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('delivery.create:sections.customer.customerCode.label')}
                  <HintTooltip
                    description={t('hint-tooltip:ecCustomerCode.description')}
                    linkLabel={t('hint-tooltip:ecCustomerCode.linkLabel')}
                    linkUrl={t('hint-tooltip:ecCustomerCode.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  name="ecCustomerCode"
                  value={field.value ?? ''}
                  onValueChange={(value) => {
                    field.onChange(value);
                    applySelectedCustomer(value);
                  }}
                  disabled={isLoading}
                  options={ecCustomerOptions}
                  placeholder={t('delivery.create:sections.customer.customerCode.placeholder')}
                  className="w-full md:w-1/2"
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="shippingName"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingName" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.name.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.name.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="shippingName"
                    placeholder={t('delivery.create:sections.customer.name.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                  <FormFieldError message={fieldState.error?.message} />
                </div>
              )}
            />
            <Controller
              name="shippingNamePhonetic"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingNamePhonetic" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.namePhonetic.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.namePhonetic.label" />
                    </span>
                  </Label>
                  <Input
                    id="shippingNamePhonetic"
                    placeholder={t('delivery.create:sections.customer.namePhonetic.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                </div>
              )}
            />
            <Controller
              name="shippingZipCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingZipCode" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.zipCode.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.zipCode.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="shippingZipCode"
                    placeholder={t('delivery.create:sections.customer.zipCode.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                  <FormFieldError message={fieldState.error?.message} />
                </div>
              )}
            />
            <Controller
              name="shippingPrefName"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingPrefName" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.prefecture.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.prefecture.label" />
                    </span>
                  </Label>
                  <Select value={field.value ?? ''} onValueChange={field.onChange} disabled>
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="shippingPrefName"
                      className="w-full"
                    >
                      <SelectValue
                        placeholder={t('delivery.create:sections.customer.prefecture.placeholder')}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {JP_PREFECTURES.map((prefecture) => (
                        <SelectItem key={prefecture} value={prefecture}>
                          {prefecture}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormFieldError message={fieldState.error?.message} />
                </div>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Controller
              name="shippingAddress1"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col md:col-span-3">
                  <Label htmlFor="shippingAddress1" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.address1.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.address1.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="shippingAddress1"
                    placeholder={t('delivery.create:sections.customer.address1.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                  <FormFieldError message={fieldState.error?.message} />
                </div>
              )}
            />
            <Controller
              name="shippingAddress2"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col md:col-span-3">
                  <Label htmlFor="shippingAddress2" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.address2.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.address2.label" />
                    </span>
                  </Label>
                  <Input
                    id="shippingAddress2"
                    placeholder={t('delivery.create:sections.customer.address2.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                </div>
              )}
            />
            <Controller
              name="shippingAddress3"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col md:col-span-3">
                  <Label htmlFor="shippingAddress3" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.address3.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.address3.label" />
                    </span>
                  </Label>
                  <Input
                    id="shippingAddress3"
                    placeholder={t('delivery.create:sections.customer.address3.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                </div>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="shippingPhone"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingPhone" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.phone.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.phone.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="shippingPhone"
                    placeholder={t('delivery.create:sections.customer.phone.placeholder')}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled
                  />
                  <FormFieldError message={fieldState.error?.message} />
                </div>
              )}
            />
            <Controller
              name="shippingEMail"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingEMail" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.create:sections.customer.email.label')}
                      <HintTooltipAuto i18nKey="delivery.create:sections.customer.email.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="shippingEMail"
                    placeholder={t('delivery.create:sections.customer.email.placeholder')}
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
      </AccordionContent>
    </AccordionItem>
  );
};

export default DeliveryCreateCustomerSection;
