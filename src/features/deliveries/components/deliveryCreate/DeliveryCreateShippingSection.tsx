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
import React, { type FC } from 'react';
import { Controller, type UseFormSetValue, useWatch } from 'react-hook-form';

import type { DeliveryCreateSectionId } from '.';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { FormFieldError } from '../../../../shared/parts/FormFieldError';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import {
  useDelivSlipIssueMethods,
  usePaymentMethods,
} from '../../../../shared/systemMasters/hooks';
import { toDelivSlipIssueMethodOptions } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { DateUtil } from '../../../../utils/dateUtil';
import { useDeliveryTimesQuery } from '../../../settings/deliveryTimes/hooks';
import { useTransportersBtoBQuery } from '../../../settings/transporters/hooks';
import type { CreateDeliveryFormType } from '../../form/create-delivery-form';
import type { SectionProps } from './types';

interface Props extends SectionProps {
  sectionId: DeliveryCreateSectionId;
  setValue: UseFormSetValue<CreateDeliveryFormType>;
}

const DeliveryCreateShippingSection: FC<Props> = ({ control, sectionId, setValue }) => {
  const transporterCode = useWatch({ control, name: 'transporterCode' });
  const deliveryTimeCode = useWatch({ control, name: 'deliveryTimeCode' });
  const { paymentMethods } = usePaymentMethods();
  const { data: transporters, isLoading: isLoadingTransporters } = useTransportersBtoBQuery();
  const { data: deliveryTimes = [], isLoading: isLoadingDeliveryTimes } =
    useDeliveryTimesQuery(transporterCode);
  const { delivSlipIssueMethods, isDelivSlipIssueMethodsLoading } = useDelivSlipIssueMethods();
  const delivSlipIssueMethodOptions = React.useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix: 'delivery.create:sections.shipping.delivSlipIssueMethodCode',
      }),
    [delivSlipIssueMethods],
  );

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
    <AccordionItem value={sectionId}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('delivery.create:sections.shipping.title')}
          <HintTooltipAuto i18nKey="delivery.create:sections.shipping.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-lg:gap-4 py-4">
          <Controller
            name="transporterCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="lg:col-span-2">
                <Label htmlFor="transporterCode" className="text-base flex items-center gap-1">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('delivery.create:sections.shipping.transporter.label')}
                  <HintTooltip
                    description={t('hint-tooltip:transporterCode.description')}
                    linkTarget="_blank"
                  />
                </Label>
                <Select
                  value={field.value ?? ''}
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
                  disabled={isLoadingTransporters}
                >
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id="transporterCode"
                    className="bg-white w-full"
                  >
                    <SelectValue
                      placeholder={t('delivery.create:sections.shipping.transporter.placeholder')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {(transporters ?? []).map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
          <Controller
            name="dateDesiredDelivery"
            control={control}
            render={({ field }) => (
              <div className="lg:col-start-1">
                <Label htmlFor="dateDesiredDelivery" className="text-base flex items-center gap-1">
                  {t('delivery.create:sections.shipping.desiredDate.label')}
                  <HintTooltip
                    description={t('hint-tooltip:dateDesiredDelivery.description')}
                    linkTarget="_blank"
                  />
                </Label>
                <DatePicker
                  id="dateDesiredDelivery"
                  className="bg-white w-full"
                  placeholder={t('delivery.create:sections.shipping.desiredDate.placeholder')}
                  date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                  onDateChange={(value) => {
                    field.onChange(DateUtil.formatDateToYYYYMMDD(value) ?? '');
                  }}
                />
              </div>
            )}
          />
          <Controller
            name="deliveryTimeCode"
            control={control}
            render={({ field }) => (
              <div>
                <Label htmlFor="deliveryTimeCode" className="text-base flex items-center gap-1">
                  {t('delivery.create:sections.shipping.desiredTime.label')}
                  <HintTooltip
                    description={t('hint-tooltip:deliveryTimeCode.description')}
                    linkTarget="_blank"
                  />
                </Label>
                <Select
                  value={field.value ?? ''}
                  onValueChange={field.onChange}
                  disabled={
                    !transporterCode || isLoadingDeliveryTimes || deliveryTimes.length === 0
                  }
                >
                  <SelectTrigger id="deliveryTimeCode" className="bg-white w-full">
                    <SelectValue
                      placeholder={t('delivery.create:sections.shipping.desiredTime.placeholder')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryTimes.map((option) => (
                      <SelectItem key={option.deliveryTimeCode} value={option.deliveryTimeCode}>
                        {option.deliveryTimeName ?? option.deliveryTimeCode}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          />
          <div className="lg:col-span-3">
            <p className="text-base font-semibold">
              {t('delivery.create:sections.shipping.deliverySlip.title')}
            </p>
          </div>
          <Controller
            name="delivSlipIssueMethodCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="lg:col-span-2 lg:col-start-1">
                <div className="flex items-center gap-1">
                  <Label htmlFor="delivSlipIssueMethodCode" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t(
                        'delivery.create:sections.shipping.deliverySlip.delivSlipIssueMethodCode.label',
                      )}
                      <HintTooltipAuto
                        i18nKey="delivery.create:sections.shipping.deliverySlip.delivSlipIssueMethodCode.label"
                        fallbackHintKey="delivSlipIssueMethodCode"
                      />
                    </span>
                  </Label>
                </div>
                <Select
                  value={field.value ?? ''}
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
                        'delivery.create:sections.shipping.deliverySlip.delivSlipIssueMethodCode.placeholder',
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
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
          <Controller
            name="paymentMethodCode"
            control={control}
            render={({ field }) => (
              <div className="lg:col-span-2 lg:col-start-1">
                <Label htmlFor="paymentMethodCode" className="text-base flex items-center gap-1">
                  {t('delivery.create:sections.shipping.paymentMethod.label')}
                  <HintTooltip
                    description={t('hint-tooltip:paymentMethodCode.description')}
                    linkTarget="_blank"
                  />
                </Label>
                <Select value={field.value ?? ''} onValueChange={field.onChange}>
                  <SelectTrigger id="paymentMethodCode" className="bg-white w-full">
                    <SelectValue
                      placeholder={t('delivery.create:sections.shipping.paymentMethod.placeholder')}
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
              </div>
            )}
          />
          <div className="lg:col-span-4">
            <p className="text-base font-semibold">
              {t('delivery.create:sections.shipping.specialNotes.title')}
            </p>
          </div>
          <Controller
            name="shippingTagDescription"
            control={control}
            render={({ field }) => (
              <div className="lg:col-span-2">
                <Label
                  htmlFor="shippingTagDescription"
                  className="text-base flex items-center gap-1"
                >
                  {t('delivery.create:sections.shipping.tagDescription.label')}
                  <HintTooltip
                    description={t('hint-tooltip:shippingTagDescription.description')}
                    linkLabel={t('hint-tooltip:shippingTagDescription.linkLabel')}
                    linkUrl={t('hint-tooltip:shippingTagDescription.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Textarea
                  id="shippingTagDescription"
                  placeholder={t('delivery.create:sections.shipping.tagDescription.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  className="min-h-[96px]"
                />
              </div>
            )}
          />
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

export default DeliveryCreateShippingSection;
