import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  DatePicker,
  HintTooltip,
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

import { OrderCreateSectionId } from '.';
import { SHIPPING_TAG_DESCRIPTION_MAX_LENGTH } from '../../../../shared/constants/const';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import {
  useDelivSlipIssueMethods,
  useDeliveryTimes,
  useOptionWrappingCodes,
  useTransporterCodesB2C,
} from '../../../../shared/systemMasters/hooks';
import { toDelivSlipIssueMethodOptions } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { DateUtil } from '../../../../utils/dateUtil';
import type { CreateOrderFormType } from '../../form/order-create-form';
import type { SectionProps } from '../types';

const OrderShippingSection: React.FC<
  SectionProps & {
    setValue: UseFormSetValue<CreateOrderFormType>;
  }
> = ({ control, setValue }) => {
  // const toOverseas = useWatch({ control, name: 'toOverseas' });
  const transporterCode = useWatch({ control, name: 'transporterCode' });
  const shippingTagMaxLength = transporterCode?.startsWith('1')
    ? SHIPPING_TAG_DESCRIPTION_MAX_LENGTH.YAMATO
    : SHIPPING_TAG_DESCRIPTION_MAX_LENGTH.DEFAULT;
  const deliveryTimeCode = useWatch({ control, name: 'deliveryTimeCode' });
  const { transporterCodesB2C, isTransporterCodesB2CLoading } = useTransporterCodesB2C();
  const { deliveryTimes, isDeliveryTimesLoading } = useDeliveryTimes(transporterCode);
  const { optionWrappingCodes, isOptionWrappingCodesLoading } = useOptionWrappingCodes();
  const { delivSlipIssueMethods, isDelivSlipIssueMethodsLoading } = useDelivSlipIssueMethods();
  const transporterOptions = transporterCodesB2C;
  const delivSlipIssueMethodOptions = React.useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix:
          'order.create:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode',
      }),
    [delivSlipIssueMethods],
  );

  // Warning dialog when changing transporter while delivery time is selected
  const [transporterChangeDialog, setTransporterChangeDialog] = React.useState<{
    open: boolean;
    pendingCode: string;
    fieldOnChange: ((value: string) => void) | null;
  }>({ open: false, pendingCode: '', fieldOnChange: null });

  const handleTransporterChangeConfirm = () => {
    const { pendingCode, fieldOnChange } = transporterChangeDialog;
    if (fieldOnChange) {
      fieldOnChange(pendingCode);
    }
    setValue('deliveryTimeCode', undefined, { shouldDirty: true });
    setTransporterChangeDialog({ open: false, pendingCode: '', fieldOnChange: null });
  };

  const handleTransporterChangeCancel = () => {
    setTransporterChangeDialog({ open: false, pendingCode: '', fieldOnChange: null });
  };

  return (
    <AccordionItem value={OrderCreateSectionId.SHIPPING}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('order.create:form.shippingSection.title')}
          <HintTooltipAuto i18nKey="order.create:form.shippingSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        {}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2 lg:col-start-1">
            <Controller
              name="transporterCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="transporterCode" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t('order.create:form.shippingSection.deliveryInfo.transporterCode.label')}
                      <HintTooltipAuto
                        i18nKey="order.create:form.shippingSection.deliveryInfo.transporterCode.label"
                        fallbackHintKey="transporterCode"
                      />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      if (deliveryTimeCode) {
                        setTransporterChangeDialog({
                          open: true,
                          pendingCode: value,
                          fieldOnChange: field.onChange,
                        });
                      } else {
                        field.onChange(value);
                        setValue('deliveryTimeCode', undefined, { shouldDirty: true });
                      }
                    }}
                    disabled={isTransporterCodesB2CLoading}
                  >
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="transporterCode"
                      className="bg-white w-full"
                    >
                      <SelectValue
                        placeholder={t(
                          'order.create:form.shippingSection.deliveryInfo.transporterCode.placeholder',
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {transporterOptions.map((option) => (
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
          <div className="lg:col-start-1 lg:col-end-2">
            <Controller
              name="dateDesiredDelivery"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col">
                  <Label htmlFor="dateDesiredDelivery" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t(
                        'order.create:form.shippingSection.deliveryInfo.dateDesiredDelivery.label',
                      )}
                      <HintTooltipAuto i18nKey="order.create:form.shippingSection.deliveryInfo.dateDesiredDelivery.label" />
                    </span>
                  </Label>
                  <DatePicker
                    id="dateDesiredDelivery"
                    className="bg-white w-full"
                    placeholder={t(
                      'order.create:form.shippingSection.deliveryInfo.dateDesiredDelivery.placeholder',
                    )}
                    date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                    onDateChange={(value) => {
                      const formatted = DateUtil.formatDateToYYYYMMDD(value);
                      field.onChange(formatted ?? '');
                    }}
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
                      {t('order.create:form.shippingSection.deliveryInfo.deliveryTimeCode.label')}
                      <HintTooltipAuto i18nKey="order.create:form.shippingSection.deliveryInfo.deliveryTimeCode.label" />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={
                      deliveryTimes.length === 0 || !transporterCode || isDeliveryTimesLoading
                    }
                  >
                    <SelectTrigger id="deliveryTimeCode" className="bg-white w-full">
                      <SelectValue
                        placeholder={t(
                          'order.create:form.shippingSection.deliveryInfo.deliveryTimeCode.placeholder',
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
              {t('order.create:form.shippingSection.deliverySlip.title')}
            </p>
          </div>
          <div className="lg:col-start-1 lg:col-end-3">
            <Controller
              name="delivSlipIssueMethodCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="delivSlipIssueMethodCode" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t(
                        'order.create:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.label',
                      )}
                      <HintTooltipAuto
                        i18nKey="order.create:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.label"
                        fallbackHintKey="delivSlipIssueMethodCode"
                      />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isDelivSlipIssueMethodsLoading}
                  >
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="delivSlipIssueMethodCode"
                      className="bg-white w-full"
                    >
                      <SelectValue
                        placeholder={t(
                          'order.create:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.placeholder',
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
              {t('order.update:form.shippingSection.specialNotes.title')}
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
                      {t('order.create:form.shippingSection.specialNotes.orderMemo.label')}
                      <HintTooltipAuto i18nKey="order.create:form.shippingSection.specialNotes.orderMemo.label" />
                    </span>
                  </Label>
                  <Textarea
                    id="orderMemo"
                    rows={3}
                    placeholder={t(
                      'order.create:form.shippingSection.specialNotes.orderMemo.placeholder',
                    )}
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
                  <Label
                    htmlFor="shippingTagDescription"
                    className="text-base flex items-center gap-1"
                  >
                    {t(
                      'order.create:form.shippingSection.specialNotes.shippingTagDescription.label',
                    )}
                    <HintTooltip
                      description={t('hint-tooltip:shippingTagDescription.description')}
                      linkLabel={t('hint-tooltip:shippingTagDescription.linkLabel')}
                      linkUrl={t('hint-tooltip:shippingTagDescription.linkUrl')}
                      linkTarget="_blank"
                    />
                  </Label>
                  <Textarea
                    id="shippingTagDescription"
                    rows={3}
                    maxLength={shippingTagMaxLength}
                    placeholder={t(
                      'order.create:form.shippingSection.specialNotes.shippingTagDescription.placeholder',
                    )}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                  <p className="mt-1 text-sm text-gray-500 whitespace-pre-line">
                    {t(
                      'order.create:form.shippingSection.specialNotes.shippingTagDescription.description.yamato',
                    )}
                    {'\n'}
                    {t(
                      'order.create:form.shippingSection.specialNotes.shippingTagDescription.description.sagawa',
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
              render={({ field, fieldState }) => {
                const ORDER_OPTION_NONE = '__none__';
                const selectValue =
                  field.value && field.value.trim() !== '' ? field.value : ORDER_OPTION_NONE;
                return (
                  <div className="flex flex-col">
                    <Label htmlFor="orderOptionNo" className="text-base flex items-center gap-1">
                      {t('order.create:form.shippingSection.specialNotes.orderOptionNo.label')}
                      <HintTooltip
                        description={t('hint-tooltip:orderOptionNo.description')}
                        linkLabel={t('hint-tooltip:orderOptionNo.linkLabel')}
                        linkUrl={t('hint-tooltip:orderOptionNo.linkUrl')}
                        linkTarget="_blank"
                      />
                    </Label>
                    <Select
                      value={selectValue}
                      onValueChange={(v) => field.onChange(v === ORDER_OPTION_NONE ? '' : v)}
                      disabled={isOptionWrappingCodesLoading || optionWrappingCodes.length === 0}
                    >
                      <SelectTrigger
                        aria-invalid={!!fieldState.error}
                        id="orderOptionNo"
                        className="bg-white w-full"
                      >
                        <SelectValue
                          placeholder={t(
                            'order.create:form.shippingSection.specialNotes.orderOptionNo.placeholder',
                          )}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ORDER_OPTION_NONE}>
                          {t('order.create:form.shippingSection.specialNotes.orderOptionNo.none')}
                        </SelectItem>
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
                );
              }}
            />
          </div>
        </div>
      </AccordionContent>

      <ConfirmDialog
        open={transporterChangeDialog.open}
        onOpenChange={(open) => {
          if (!open) handleTransporterChangeCancel();
        }}
        title={t('order.update:form.shippingSection.deliveryInfo.transporterChangeWarning.title')}
        message={t(
          'order.update:form.shippingSection.deliveryInfo.transporterChangeWarning.message',
        )}
        confirmText={t(
          'order.update:form.shippingSection.deliveryInfo.transporterChangeWarning.confirmButton',
        )}
        cancelText={t(
          'order.update:form.shippingSection.deliveryInfo.transporterChangeWarning.cancelButton',
        )}
        onConfirm={handleTransporterChangeConfirm}
        onCancel={handleTransporterChangeCancel}
        variant="warning"
      />
    </AccordionItem>
  );
};

export default OrderShippingSection;
