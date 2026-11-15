import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  DatePicker,
  HintTooltip,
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
import React, { useEffect } from 'react';
import { Controller, type UseFormSetValue } from 'react-hook-form';

import { DeliveryInstructionDetailSectionId } from '.';
import type { OrderTransporterCodeValue } from '../../../../shared/constants/const';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import {
  useDelivSlipIssueMethods,
  useDeliveryTimes,
  usePaymentMethods,
} from '../../../../shared/systemMasters/hooks';
import { toDelivSlipIssueMethodOptions } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { DateUtil } from '../../../../utils/dateUtil';
import { useTransportersBtoBQuery } from '../../../settings/transporters/hooks';
import type { DeliveryInstructionDetailFormType } from '../../form/delivery-instruction-detail-form';
import type { DeliveryInstructionDetailShippingSectionProps } from './types';

const DeliveryInstructionDetailShippingSection: React.FC<
  DeliveryInstructionDetailShippingSectionProps & {
    setValue: UseFormSetValue<DeliveryInstructionDetailFormType>;
    siteName: string;
    initialTransporterCode?: string;
    initialDeliveryTimeCode?: string;
  }
> = ({
  control,
  setValue,
  siteName,
  initialTransporterCode,
  initialDeliveryTimeCode,
  isReadOnly,
}) => {
  const readOnly = Boolean(isReadOnly);
  const [selectedTransporterCode, setSelectedTransporterCode] = React.useState(
    initialTransporterCode ?? '',
  );
  const [selectedDeliveryTimeCode, setSelectedDeliveryTimeCode] = React.useState(
    initialDeliveryTimeCode ?? '',
  );
  const { data: transporterMaster, isLoading: isLoadingTransporters } = useTransportersBtoBQuery();
  const { deliveryTimes, isDeliveryTimesLoading } = useDeliveryTimes(selectedTransporterCode);
  const { delivSlipIssueMethods, isDelivSlipIssueMethodsLoading } = useDelivSlipIssueMethods();
  const { paymentMethods } = usePaymentMethods();

  const hasSyncedTransporter = React.useRef(false);
  useEffect(() => {
    if (!hasSyncedTransporter.current && initialTransporterCode) {
      hasSyncedTransporter.current = true;
      setSelectedTransporterCode(initialTransporterCode);
      setValue('transporterCode', initialTransporterCode as OrderTransporterCodeValue, {
        shouldDirty: false,
      });
    }
  }, [initialTransporterCode, setValue]);

  const hasSyncedDeliveryTime = React.useRef(false);
  useEffect(() => {
    if (!hasSyncedDeliveryTime.current && initialDeliveryTimeCode && deliveryTimes.length > 0) {
      hasSyncedDeliveryTime.current = true;
      setSelectedDeliveryTimeCode(initialDeliveryTimeCode);
      setValue('deliveryTimeCode', initialDeliveryTimeCode, { shouldDirty: false });
    }
  }, [initialDeliveryTimeCode, deliveryTimes, setValue]);

  const [transporterChangeDialog, setTransporterChangeDialog] = React.useState<{
    open: boolean;
    pendingCode: string;
  }>({ open: false, pendingCode: '' });

  const handleTransporterChange = (value: string) => {
    if (readOnly) return;
    if (selectedDeliveryTimeCode) {
      setTransporterChangeDialog({ open: true, pendingCode: value });
    } else {
      setSelectedTransporterCode(value);
      setValue('transporterCode', value, { shouldDirty: true });
      setValue('deliveryTimeCode', undefined, { shouldDirty: true });
    }
  };

  const handleTransporterChangeConfirm = () => {
    const value = transporterChangeDialog.pendingCode;
    setSelectedTransporterCode(value);
    setSelectedDeliveryTimeCode('');
    setValue('transporterCode', value, { shouldDirty: true });
    setValue('deliveryTimeCode', undefined, { shouldDirty: true });
    setTransporterChangeDialog({ open: false, pendingCode: '' });
  };

  const handleTransporterChangeCancel = () => {
    setTransporterChangeDialog({ open: false, pendingCode: '' });
  };

  const transporterOptions = React.useMemo(() => {
    if (!transporterMaster) {
      return [];
    }
    return transporterMaster.map((transporter) => ({
      code: transporter.code,
      label: transporter.name,
    }));
  }, [transporterMaster]);

  const extendedTransporterOptions = React.useMemo(() => {
    if (!selectedTransporterCode) {
      return transporterOptions;
    }
    const exists = transporterOptions.some((option) => option.code === selectedTransporterCode);
    if (exists) {
      return transporterOptions;
    }
    return [
      {
        code: selectedTransporterCode,
        label: selectedTransporterCode,
      },
      ...transporterOptions,
    ];
  }, [selectedTransporterCode, transporterOptions]);

  const delivSlipIssueMethodOptions = React.useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix: 'delivery.detail:shippingSection.deliveryInfo.delivSlipIssueMethodCode',
      }),
    [delivSlipIssueMethods],
  );

  return (
    <AccordionItem value={DeliveryInstructionDetailSectionId.SHIPPING}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('delivery.detail:shippingSection.deliveryInfo.title')}
          <HintTooltipAuto i18nKey="delivery.detail:shippingSection.deliveryInfo.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        {}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-lg:gap-4">
          <Controller
            name="transInvNo"
            control={control}
            render={({ field, fieldState }) => (
              <div className="lg:col-span-1">
                <Label htmlFor="transInvNo" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:shippingSection.deliveryInfo.transInvNo.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:shippingSection.deliveryInfo.transInvNo.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="transInvNo"
                  disabled={readOnly}
                  placeholder={t(
                    'delivery.detail:shippingSection.deliveryInfo.transInvNo.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
                {fieldState.error?.message ? (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                ) : null}
              </div>
            )}
          />

          <div className="lg:col-span-2 lg:col-start-1">
            <Label htmlFor="transporterCode" className="text-base">
              <Badge size="sm" className="mr-1.5">
                {t('common:required')}
              </Badge>
              {t('delivery.detail:shippingSection.deliveryInfo.transporterCode.label')}
            </Label>
            <Select
              value={selectedTransporterCode}
              onValueChange={handleTransporterChange}
              disabled={readOnly || isLoadingTransporters}
            >
              <SelectTrigger id="transporterCode" className="bg-white w-full">
                <SelectValue
                  placeholder={t(
                    'delivery.detail:shippingSection.deliveryInfo.transporterCode.placeholder',
                  )}
                />
              </SelectTrigger>
              <SelectContent>
                {extendedTransporterOptions.map((option) => (
                  <SelectItem key={option.code} value={option.code}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="lg:col-span-1">
            <Label htmlFor="siteName" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('delivery.detail:shippingSection.deliveryInfo.siteName.label')}
                <HintTooltipAuto
                  i18nKey="delivery.detail:shippingSection.deliveryInfo.siteName.label"
                  fallbackHintKey="siteName"
                />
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
                      {t('delivery.detail:shippingSection.deliveryInfo.dateDesiredDelivery.label')}
                      <HintTooltipAuto i18nKey="delivery.detail:shippingSection.deliveryInfo.dateDesiredDelivery.label" />
                    </span>
                  </Label>
                  <DatePicker
                    id="dateDesiredDelivery"
                    className="bg-white w-full"
                    disabled={readOnly}
                    placeholder={t(
                      'delivery.detail:shippingSection.deliveryInfo.dateDesiredDelivery.placeholder',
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
            <div className="flex flex-col">
              <Label htmlFor="deliveryTimeCode" className="text-base">
                <span className="inline-flex items-center gap-1">
                  {t('delivery.detail:shippingSection.deliveryInfo.deliveryTimeCode.label')}
                  <HintTooltipAuto i18nKey="delivery.detail:shippingSection.deliveryInfo.deliveryTimeCode.label" />
                </span>
              </Label>
              <Select
                value={selectedDeliveryTimeCode}
                onValueChange={(value) => {
                  setSelectedDeliveryTimeCode(value);
                  setValue('deliveryTimeCode', value, { shouldDirty: true });
                }}
                disabled={
                  readOnly ||
                  deliveryTimes.length === 0 ||
                  isDeliveryTimesLoading ||
                  !selectedTransporterCode
                }
              >
                <SelectTrigger id="deliveryTimeCode" className="bg-white w-full">
                  <SelectValue
                    placeholder={t(
                      'delivery.detail:shippingSection.deliveryInfo.deliveryTimeCode.placeholder',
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
          </div>

          <div className="col-span-1 min-w-0 lg:col-start-1 lg:col-end-3">
            <Controller
              name="paymentMethodCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex min-w-0 w-full flex-col">
                  <Label htmlFor="paymentMethodCode" className="text-base flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('delivery.detail:itemsSection.paymentMethodCode.label')}
                    <HintTooltip
                      description={t('hint-tooltip:paymentMethodCode.description')}
                      linkTarget="_blank"
                    />
                  </Label>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="paymentMethodCode"
                      className="bg-white w-full"
                    >
                      <SelectValue
                        placeholder={t(
                          'delivery.detail:itemsSection.paymentMethodCode.placeholder',
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map((paymentMethod) => (
                        <SelectItem key={paymentMethod.code} value={paymentMethod.code}>
                          {paymentMethod.name}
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

          <div className="col-span-1 lg:col-span-4">
            <p className="text-base font-semibold">
              {t('delivery.detail:shippingSection.deliveryNote.title')}
            </p>
          </div>
          <div className="col-span-1 min-w-0 lg:col-start-1 lg:col-end-3">
            <Controller
              name="delivSlipIssueMethodCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex min-w-0 w-full flex-col">
                  <Label htmlFor="delivSlipIssueMethodCode" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t(
                        'delivery.detail:shippingSection.deliverySlip.delivSlipIssueMethodCode.label',
                      )}
                      <HintTooltipAuto
                        i18nKey="delivery.detail:shippingSection.deliverySlip.delivSlipIssueMethodCode.label"
                        fallbackHintKey="delivSlipIssueMethodCode"
                      />
                    </span>
                  </Label>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={readOnly || isDelivSlipIssueMethodsLoading}
                  >
                    <SelectTrigger
                      aria-invalid={!!fieldState.error}
                      id="delivSlipIssueMethodCode"
                      className="bg-white w-full"
                    >
                      <SelectValue
                        placeholder={t(
                          'delivery.detail:shippingSection.deliverySlip.delivSlipIssueMethodCode.placeholder',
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

          <div className="col-span-1 lg:col-span-4">
            <p className="text-base font-semibold">
              {t('delivery.detail:shippingSection.specialNotes.title')}
            </p>
          </div>

          <div className="col-span-1 min-w-0 lg:col-start-1 lg:col-end-3">
            <Controller
              name="orderMemo"
              control={control}
              render={({ field }) => (
                <div className="flex min-w-0 w-full flex-col">
                  <Label htmlFor="orderMemo" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.detail:shippingSection.specialNotes.orderMemo.label')}
                      <HintTooltipAuto i18nKey="delivery.detail:shippingSection.specialNotes.orderMemo.label" />
                    </span>
                  </Label>
                  <Textarea
                    id="orderMemo"
                    rows={3}
                    className="min-h-[5rem] w-full min-w-0"
                    disabled={readOnly}
                    placeholder={t(
                      'delivery.detail:shippingSection.specialNotes.orderMemo.placeholder',
                    )}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                </div>
              )}
            />
          </div>
          <div className="col-span-1 min-w-0 lg:col-start-1 lg:col-end-3">
            <Controller
              name="shippingTagDescription"
              control={control}
              render={({ field }) => (
                <div className="flex min-w-0 w-full flex-col">
                  <Label
                    htmlFor="shippingTagDescription"
                    className="text-base flex items-center gap-1"
                  >
                    {t('delivery.detail:shippingSection.specialNotes.shippingTagDescription.label')}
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
                    className="min-h-[5rem] w-full min-w-0"
                    disabled={readOnly}
                    placeholder={t(
                      'delivery.detail:shippingSection.specialNotes.shippingTagDescription.placeholder',
                    )}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                  />
                  <p className="mt-1 text-sm text-gray-500 whitespace-pre-line">
                    {t(
                      'delivery.detail:shippingSection.specialNotes.shippingTagDescription.description.yamato',
                    )}
                    {'\n'}
                    {t(
                      'delivery.detail:shippingSection.specialNotes.shippingTagDescription.description.sagawa',
                    )}
                  </p>
                </div>
              )}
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

export default DeliveryInstructionDetailShippingSection;
