import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  DatePicker,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import React from 'react';
import { Controller, type UseFormSetValue, useWatch } from 'react-hook-form';

import { OrderShippedSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import {
  useDelivSlipIssueMethods,
  useDeliveryTimes,
  useOptionWrappingCodes,
} from '../../../../shared/systemMasters/hooks';
import { toDelivSlipIssueMethodOptions } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { DateUtil } from '../../../../utils/dateUtil';
import { useTransportersAllQuery } from '../../../settings/transporters/hooks';
import type { UpdateOrderFormType } from '../../form/order-update-form';
import type { OrderShippedShippingSectionProps } from './types';

const OrderShippedShippingSection: React.FC<
  OrderShippedShippingSectionProps & {
    setValue: UseFormSetValue<UpdateOrderFormType>;
    siteName: string;
  }
> = ({ control, setValue, siteName, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  // const toOverseas = useWatch({ control, name: 'toOverseas' });
  const transporterCode = useWatch({ control, name: 'transporterCode' });
  const { data: transporterMaster, isLoading: isLoadingTransporters } = useTransportersAllQuery();
  const { deliveryTimes, isDeliveryTimesLoading } = useDeliveryTimes(transporterCode);
  const { optionWrappingCodes, isOptionWrappingCodesLoading } = useOptionWrappingCodes();
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();

  const transporterOptions = React.useMemo(() => {
    if (!transporterMaster) {
      return [];
    }
    return transporterMaster.map((transporter) => ({
      code: transporter.code,
      label: transporter.name,
    }));
  }, [transporterMaster]);

  const delivSlipIssueMethodOptions = React.useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix:
          'order.shipped:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode',
      }),
    [delivSlipIssueMethods],
  );

  return (
    <AccordionItem value={OrderShippedSectionId.SHIPPING}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('order.shipped:form.shippingSection.deliveryInfo.title')}
          <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.deliveryInfo.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        {}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Controller
            name="transInvNo"
            control={control}
            render={({ field, fieldState }) => (
              <div className="lg:col-span-1">
                <Label htmlFor="transInvNo" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.shipped:form.shippingSection.deliveryInfo.transInvNo.label')}
                    <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.deliveryInfo.transInvNo.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="transInvNo"
                  placeholder={t(
                    'order.shipped:form.shippingSection.deliveryInfo.transInvNo.placeholder',
                  )}
                  disabled={readOnly}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                {fieldState.error?.message ? (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                ) : null}
              </div>
            )}
          />

          <Controller
            name="transporterCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="lg:col-span-2 lg:col-start-1">
                <Label htmlFor="transporterCode" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('order.shipped:form.shippingSection.deliveryInfo.transporterCode.label')}
                    <HintTooltipAuto
                      i18nKey="order.shipped:form.shippingSection.deliveryInfo.transporterCode.label"
                      fallbackHintKey="transporterCode"
                    />
                  </span>
                </Label>
                <Select
                  value={field.value || ''}
                  onValueChange={(value) => {
                    if (readOnly) {
                      return;
                    }
                    field.onChange(value);
                    setValue('deliveryTimeCode', undefined, { shouldDirty: true });
                  }}
                  disabled={readOnly || isLoadingTransporters}
                >
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id="transporterCode"
                    className={`w-full ${readOnly ? 'bg-gray-50 text-gray-600' : 'bg-white'}`}
                  >
                    <SelectValue
                      placeholder={t(
                        'order.shipped:form.shippingSection.deliveryInfo.transporterCode.placeholder',
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {transporterOptions.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
          <div className="md:col-span-1">
            <Label htmlFor="siteName" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('order.shipped:form.shippingSection.deliveryInfo.siteName.label')}
                <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.deliveryInfo.siteName.label" />
              </span>
            </Label>
            <Input id="siteName" value={siteName} disabled />
          </div>
          <div className="lg:col-start-1 lg:col-end-2">
            <Controller
              name="dateDesiredDelivery"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col">
                  <Label htmlFor="dateDesiredDelivery" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t(
                        'order.shipped:form.shippingSection.deliveryInfo.dateDesiredDelivery.label',
                      )}
                      <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.deliveryInfo.dateDesiredDelivery.label" />
                    </span>
                  </Label>
                  <DatePicker
                    id="dateDesiredDelivery"
                    className="bg-white w-full"
                    placeholder={t(
                      'order.shipped:form.shippingSection.deliveryInfo.dateDesiredDelivery.placeholder',
                    )}
                    date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                    onDateChange={(value) => {
                      if (readOnly) {
                        return;
                      }
                      const formatted = DateUtil.formatDateToYYYYMMDD(value);
                      field.onChange(formatted ?? '');
                    }}
                    disabled={readOnly}
                  />
                </div>
              )}
            />
          </div>
          <div className="lg:col-start-2 lg:col-end-3">
            <Controller
              name="deliveryTimeCode"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col">
                  <Label htmlFor="deliveryTimeCode" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.shippingSection.deliveryInfo.deliveryTimeCode.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.deliveryInfo.deliveryTimeCode.label" />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (readOnly) {
                        return;
                      }
                      field.onChange(value);
                    }}
                    disabled={
                      deliveryTimes.length === 0 ||
                      readOnly ||
                      !transporterCode ||
                      isDeliveryTimesLoading
                    }
                  >
                    <SelectTrigger
                      id="deliveryTimeCode"
                      className={`w-full ${readOnly ? 'bg-gray-50 text-gray-600' : 'bg-white'}`}
                    >
                      <SelectValue
                        placeholder={t(
                          'order.shipped:form.shippingSection.deliveryInfo.deliveryTimeCode.placeholder',
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {deliveryTimes.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            />
          </div>
          <div className="lg:col-span-4">
            <p className="text-base font-semibold">
              {t('order.shipped:form.shippingSection.deliverySlip.title')}
            </p>
          </div>
          <div className="lg:col-start-1 lg:col-end-3">
            <Controller
              name="delivSlipIssueMethodCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="delivSlipIssueMethodCode" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t(
                        'order.shipped:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.label',
                      )}
                      <HintTooltipAuto
                        i18nKey="order.shipped:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.label"
                        fallbackHintKey="delivSlipIssueMethodCode"
                      />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (readOnly) {
                        return;
                      }
                      field.onChange(value);
                    }}
                    disabled={readOnly}
                  >
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="delivSlipIssueMethodCode"
                      className={`w-full ${readOnly ? 'bg-gray-50 text-gray-600' : 'bg-white'}`}
                    >
                      <SelectValue
                        placeholder={t(
                          'order.shipped:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.placeholder',
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {delivSlipIssueMethodOptions.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          </div>

          <div className="lg:col-span-4">
            <p className="text-base font-semibold">
              {t('order.shipped:form.shippingSection.specialNotes.title')}
            </p>
          </div>

          <div className="lg:col-start-1 lg:col-end-3">
            <Controller
              name="orderMemo"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col">
                  <Label htmlFor="orderMemo" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.shippingSection.specialNotes.orderMemo.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.specialNotes.orderMemo.label" />
                    </span>
                  </Label>
                  <Textarea
                    id="orderMemo"
                    rows={3}
                    placeholder={t(
                      'order.shipped:form.shippingSection.specialNotes.orderMemo.placeholder',
                    )}
                    disabled={readOnly}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                </div>
              )}
            />
          </div>
          <div className="lg:col-start-1 lg:col-end-3">
            <Controller
              name="shippingTagDescription"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col">
                  <Label htmlFor="shippingTagDescription" className="text-base">
                    {t(
                      'order.shipped:form.shippingSection.specialNotes.shippingTagDescription.label',
                    )}
                  </Label>
                  <Textarea
                    id="shippingTagDescription"
                    rows={3}
                    placeholder={t(
                      'order.shipped:form.shippingSection.specialNotes.shippingTagDescription.placeholder',
                    )}
                    disabled={readOnly}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                  <p className="mt-1 text-sm text-gray-500 whitespace-pre-line">
                    {t(
                      'order.shipped:form.shippingSection.specialNotes.shippingTagDescription.description.yamato',
                    )}
                    {'\n'}
                    {t(
                      'order.shipped:form.shippingSection.specialNotes.shippingTagDescription.description.sagawa',
                    )}
                  </p>
                </div>
              )}
            />
          </div>
          <div className="lg:col-start-1 lg:col-end-3">
            <Controller
              name="orderOptionNo"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="orderOptionNo" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.shippingSection.specialNotes.orderOptionNo.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.shippingSection.specialNotes.orderOptionNo.label" />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (readOnly) {
                        return;
                      }
                      field.onChange(value);
                    }}
                    disabled={
                      readOnly || isOptionWrappingCodesLoading || optionWrappingCodes.length === 0
                    }
                  >
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="orderOptionNo"
                      className={`w-full ${readOnly ? 'bg-gray-50 text-gray-600' : 'bg-white'}`}
                    >
                      <SelectValue
                        placeholder={t(
                          'order.shipped:form.shippingSection.specialNotes.orderOptionNo.placeholder',
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {optionWrappingCodes.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                          {option.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default OrderShippedShippingSection;
