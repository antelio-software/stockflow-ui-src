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
import React from 'react';
import { Controller, type UseFormSetValue } from 'react-hook-form';

import { OrderUpdateSectionId } from '.';
import { SHIPPING_TAG_DESCRIPTION_MAX_LENGTH } from '../../../../shared/constants/const';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import {
  useDelivSlipIssueMethods,
  useDeliveryTimes,
  useOptionWrappingCodes,
} from '../../../../shared/systemMasters/hooks';
import { toDelivSlipIssueMethodOptions } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { DateUtil } from '../../../../utils/dateUtil';
import { useTransportersBtoCQuery } from '../../../settings/transporters/hooks';
import type { UpdateOrderFormType } from '../../form/order-update-form';
import type { OrderUpdateShippingSectionProps } from './types';

const OrderUpdateShippingSection: React.FC<
  OrderUpdateShippingSectionProps & {
    setValue: UseFormSetValue<UpdateOrderFormType>;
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
  hideWrapping,
  isReadOnly,
}) => {
  const readOnly = Boolean(isReadOnly);
  // Manage transporterCode / deliveryTimeCode with local state because
  // reset() does not reliably reach Controllers inside AccordionContent.
  const [selectedTransporterCode, setSelectedTransporterCode] = React.useState(
    initialTransporterCode ?? '',
  );
  const [selectedDeliveryTimeCode, setSelectedDeliveryTimeCode] = React.useState(
    initialDeliveryTimeCode ?? '',
  );
  const shippingTagMaxLength = selectedTransporterCode?.startsWith('1')
    ? SHIPPING_TAG_DESCRIPTION_MAX_LENGTH.YAMATO
    : SHIPPING_TAG_DESCRIPTION_MAX_LENGTH.DEFAULT;
  const { data: transporterMaster } = useTransportersBtoCQuery();
  const { deliveryTimes, isDeliveryTimesLoading } = useDeliveryTimes(selectedTransporterCode);
  const { optionWrappingCodes, isOptionWrappingCodesLoading } = useOptionWrappingCodes();
  const { delivSlipIssueMethods, isDelivSlipIssueMethodsLoading } = useDelivSlipIssueMethods();
  const transporterOptions = transporterMaster ?? [];
  const delivSlipIssueMethodOptions = React.useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix:
          'order.update:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode',
      }),
    [delivSlipIssueMethods],
  );

  // Sync initial transporterCode into the form store
  const hasSyncedTransporter = React.useRef(false);
  React.useEffect(() => {
    if (!hasSyncedTransporter.current && initialTransporterCode) {
      hasSyncedTransporter.current = true;
      setSelectedTransporterCode(initialTransporterCode);
      setValue('transporterCode', initialTransporterCode, { shouldDirty: false });
    }
  }, [initialTransporterCode, setValue]);

  // Sync initial deliveryTimeCode into the form store once delivery time options are loaded
  const hasSyncedDeliveryTime = React.useRef(false);
  React.useEffect(() => {
    if (!hasSyncedDeliveryTime.current && initialDeliveryTimeCode && deliveryTimes.length > 0) {
      hasSyncedDeliveryTime.current = true;
      setSelectedDeliveryTimeCode(initialDeliveryTimeCode);
      setValue('deliveryTimeCode', initialDeliveryTimeCode, { shouldDirty: false });
    }
  }, [initialDeliveryTimeCode, deliveryTimes, setValue]);

  // Warning dialog when changing transporter while delivery time is selected
  const [transporterChangeDialog, setTransporterChangeDialog] = React.useState<{
    open: boolean;
    pendingCode: string;
  }>({ open: false, pendingCode: '' });

  const handleTransporterChange = (value: string) => {
    if (readOnly) return;
    if (selectedDeliveryTimeCode) {
      // Delivery time is set → show warning before changing
      setTransporterChangeDialog({ open: true, pendingCode: value });
    } else {
      // No delivery time → change immediately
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

  return (
    <AccordionItem value={OrderUpdateSectionId.SHIPPING}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('order.update:form.shippingSection.deliveryInfo.title')}
          <HintTooltipAuto i18nKey="order.update:form.shippingSection.deliveryInfo.title" />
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
                    {t('order.update:form.shippingSection.deliveryInfo.transInvNo.label')}
                    <HintTooltipAuto i18nKey="order.update:form.shippingSection.deliveryInfo.transInvNo.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="transInvNo"
                  placeholder={t(
                    'order.update:form.shippingSection.deliveryInfo.transInvNo.placeholder',
                  )}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled={readOnly}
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
              <span className="inline-flex items-center gap-1">
                {t('order.update:form.shippingSection.deliveryInfo.transporterCode.label')}
                <HintTooltipAuto
                  i18nKey="order.update:form.shippingSection.deliveryInfo.transporterCode.label"
                  fallbackHintKey="transporterCode"
                />
              </span>
            </Label>
            <Select
              value={selectedTransporterCode}
              onValueChange={handleTransporterChange}
              disabled={readOnly}
            >
              <SelectTrigger
                id="transporterCode"
                className={readOnly ? 'w-full bg-gray-50 text-gray-600' : 'bg-white w-full'}
              >
                <SelectValue
                  placeholder={t(
                    'order.update:form.shippingSection.deliveryInfo.transporterCode.placeholder',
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
          </div>
          <div className="lg:col-span-1">
            <Label htmlFor="siteName" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('order.update:form.shippingSection.deliveryInfo.siteName.label')}
                <HintTooltipAuto i18nKey="order.update:form.shippingSection.deliveryInfo.siteName.label" />
              </span>
            </Label>
            <Input id="siteName" value={siteName} disabled className="bg-gray-50 text-gray-600" />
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
                        'order.update:form.shippingSection.deliveryInfo.dateDesiredDelivery.label',
                      )}
                      <HintTooltipAuto i18nKey="order.update:form.shippingSection.deliveryInfo.dateDesiredDelivery.label" />
                    </span>
                  </Label>
                  <DatePicker
                    id="dateDesiredDelivery"
                    className={readOnly ? 'w-full bg-gray-50 text-gray-600' : 'bg-white w-full'}
                    placeholder={t(
                      'order.update:form.shippingSection.deliveryInfo.dateDesiredDelivery.placeholder',
                    )}
                    date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                    onDateChange={(value) => {
                      if (readOnly) return;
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
            <div className="flex flex-col">
              <Label htmlFor="deliveryTimeCode" className="text-base">
                <span className="inline-flex items-center gap-1">
                  {t('order.update:form.shippingSection.deliveryInfo.deliveryTimeCode.label')}
                  <HintTooltipAuto i18nKey="order.update:form.shippingSection.deliveryInfo.deliveryTimeCode.label" />
                </span>
              </Label>
              <Select
                value={selectedDeliveryTimeCode}
                onValueChange={(value) => {
                  if (readOnly) return;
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
                <SelectTrigger
                  id="deliveryTimeCode"
                  className={readOnly ? 'w-full bg-gray-50 text-gray-600' : 'bg-white w-full'}
                >
                  <SelectValue
                    placeholder={t(
                      'order.update:form.shippingSection.deliveryInfo.deliveryTimeCode.placeholder',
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
          <div className="lg:col-span-4">
            <p className="text-base font-semibold">
              {t('order.update:form.shippingSection.deliverySlip.title')}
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
                        'order.update:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.label',
                      )}
                      <HintTooltipAuto
                        i18nKey="order.update:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.label"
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
                      className={readOnly ? 'w-full bg-gray-50 text-gray-600' : 'bg-white w-full'}
                    >
                      <SelectValue
                        placeholder={t(
                          'order.update:form.shippingSection.deliverySlip.delivSlipIssueMethodCode.placeholder',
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
                      {t('order.update:form.shippingSection.specialNotes.orderMemo.label')}
                      <HintTooltipAuto i18nKey="order.update:form.shippingSection.specialNotes.orderMemo.label" />
                    </span>
                  </Label>
                  <Textarea
                    id="orderMemo"
                    rows={3}
                    placeholder={t(
                      'order.update:form.shippingSection.specialNotes.orderMemo.placeholder',
                    )}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled={readOnly}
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
                      'order.update:form.shippingSection.specialNotes.shippingTagDescription.label',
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
                      'order.update:form.shippingSection.specialNotes.shippingTagDescription.placeholder',
                    )}
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    disabled={readOnly}
                  />
                  <p className="mt-1 text-sm text-gray-500 whitespace-pre-line">
                    {t(
                      'order.update:form.shippingSection.specialNotes.shippingTagDescription.description.yamato',
                    )}
                    {'\n'}
                    {t(
                      'order.update:form.shippingSection.specialNotes.shippingTagDescription.description.sagawa',
                    )}
                  </p>
                </div>
              )}
            />
          </div>
          {!hideWrapping && (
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
                        {t('order.update:form.shippingSection.specialNotes.orderOptionNo.label')}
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
                        disabled={readOnly || isOptionWrappingCodesLoading}
                      >
                        <SelectTrigger
                          aria-invalid={!!fieldState.error}
                          id="orderOptionNo"
                          className="bg-white w-full"
                        >
                          <SelectValue
                            placeholder={t(
                              'order.update:form.shippingSection.specialNotes.orderOptionNo.placeholder',
                            )}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ORDER_OPTION_NONE}>
                            {t('order.update:form.shippingSection.specialNotes.orderOptionNo.none')}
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
          )}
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

export default OrderUpdateShippingSection;
