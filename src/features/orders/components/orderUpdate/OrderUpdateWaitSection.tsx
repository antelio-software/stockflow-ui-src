import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Label,
  Switch,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { Controller, type ControllerRenderProps } from 'react-hook-form';

import { OrderUpdateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { UpdateOrderFormType } from '../../form/order-update-form';
import type { OrderUpdateSectionProps } from './types';

const OrderUpdateWaitSection: React.FC<
  OrderUpdateSectionProps & { onToggleSwitch: (checked: boolean) => void }
> = ({ control, onToggleSwitch, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<UpdateOrderFormType, 'waitForConfirmFlag'>,
  ) => {
    if (readOnly) return;
    field.onChange(checked);
    onToggleSwitch(checked);
  };

  return (
    <AccordionItem value={OrderUpdateSectionId.ORDER_WAIT}>
      <div className="flex items-center justify-between">
        <Controller
          name="waitForConfirmFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <Switch
                id="waitForConfirmFlag"
                name="waitForConfirmFlag"
                checked={field.value}
                onCheckedChange={(checked) => handleSwitchChange(checked, field)}
                disabled={readOnly}
              />
              <Label htmlFor="waitForConfirmFlag" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('order.update:form.waitSection.title')}
                  <HintTooltipAuto i18nKey="order.update:form.waitSection.title" />
                </span>
              </Label>
            </div>
          )}
        />
        <AccordionTrigger size="lg" iconPosition="end" disabled />
      </div>
      <AccordionContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Controller
            name="waitForConfirmReason"
            control={control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <Label htmlFor="waitForConfirmReason" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('order.update:form.waitSection.waitForConfirmReason.label')}
                    <HintTooltipAuto i18nKey="order.update:form.waitSection.waitForConfirmReason.label" />
                  </span>
                </Label>
                <Textarea
                  id="waitForConfirmReason"
                  rows={3}
                  placeholder={t('order.update:form.waitSection.waitForConfirmReason.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled={readOnly}
                />
              </div>
            )}
          />
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default OrderUpdateWaitSection;
