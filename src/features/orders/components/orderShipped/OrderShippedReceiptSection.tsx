import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  DatePicker,
  Input,
  Label,
  Switch,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { Controller, type ControllerRenderProps } from 'react-hook-form';
import { OrderShippedSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { DateUtil } from '../../../../utils/dateUtil';
import type { UpdateOrderFormType } from '../../form/order-update-form';
import type { OrderShippedSectionProps } from './types';

const OrderShippedReceiptSection: React.FC<
  OrderShippedSectionProps & { onToggleSwitch: (checked: boolean) => void }
> = ({ control, onToggleSwitch, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<UpdateOrderFormType, 'isIssueReceipt'>,
  ) => {
    field.onChange(checked);
    onToggleSwitch(checked);
  };
  return (
    <AccordionItem value={OrderShippedSectionId.RECEIPT}>
      <div className="flex items-center justify-between">
        <Controller
          name="isIssueReceipt"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <Switch
                id="isIssueReceipt"
                name="isIssueReceipt"
                checked={field.value}
                onCheckedChange={(checked) => {
                  if (readOnly) {
                    return;
                  }
                  handleSwitchChange(checked, field);
                }}
                disabled={readOnly}
              />
              <Label htmlFor="isIssueReceipt" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('order.shipped:form.receiptSection.isIssueReceipt.label')}
                  <HintTooltipAuto i18nKey="order.shipped:form.receiptSection.isIssueReceipt.label" />
                </span>
              </Label>
            </div>
          )}
        />
        <AccordionTrigger size="lg" iconPosition="end" disabled />
      </div>
      <AccordionContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="col-start-1">
            <Controller
              name="dateReceipt"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="dateReceipt" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.receiptSection.issueDate.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.receiptSection.issueDate.label" />
                    </span>
                  </Label>
                  <DatePicker
                    aria-invalid={!!fieldState.error}
                    id="dateReceipt"
                    className="bg-white w-full"
                    date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                    placeholder={t('order.shipped:form.receiptSection.issueDate.placeholder')}
                    onDateChange={(value) => {
                      if (readOnly) {
                        return;
                      }
                      const formatted = DateUtil.formatDateToYYYYMMDD(value);
                      field.onChange(formatted ?? '');
                    }}
                    disabled={readOnly}
                  />
                  {fieldState.error?.message ? (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  ) : null}
                </div>
              )}
            />
          </div>
          <div className="md:col-start-2 md:col-end-2">
            <Controller
              name="amtReceipt"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Label htmlFor="amtReceipt" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.receiptSection.amtReceipt.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.receiptSection.amtReceipt.label" />
                    </span>
                  </Label>
                  <div className="relative group">
                    <Input
                      aria-invalid={!!fieldState.error}
                      startAdornment={'\u00A5'}
                      startAdornmentVariant="addon"
                      id="amtReceipt"
                      type="number"
                      placeholder={t('order.shipped:form.receiptSection.amtReceipt.placeholder')}
                      disabled={readOnly}
                      value={field.value?.toString() || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? undefined : Number.parseFloat(value));
                      }}
                      className="pl-12"
                    />
                  </div>
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
          <div className="md:col-start-1 md:col-end-4">
            <Controller
              name="receiptName"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col md:col-span-2">
                  <Label htmlFor="receiptName" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.receiptSection.receiptName.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.receiptSection.receiptName.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="receiptName"
                    placeholder={t('order.shipped:form.receiptSection.receiptName.placeholder')}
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
          </div>
          <div className="md:col-start-4 md:col-end-5">
            <Controller
              name="honorific"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="honorific" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.receiptSection.honorific.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.receiptSection.honorific.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="honorific"
                    placeholder={t('order.shipped:form.receiptSection.honorific.placeholder')}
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
          </div>
          <div className="md:col-start-1 md:col-end-5">
            <Controller
              name="receiptDescription"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="receiptDescription" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('order.shipped:form.receiptSection.receiptDescription.label')}
                      <HintTooltipAuto i18nKey="order.shipped:form.receiptSection.receiptDescription.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="receiptDescription"
                    placeholder={t(
                      'order.shipped:form.receiptSection.receiptDescription.placeholder',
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
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default OrderShippedReceiptSection;
