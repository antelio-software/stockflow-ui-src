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

import { DeliveryInstructionDetailSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { DeliveryInstructionDetailFormType } from '../../form/delivery-instruction-detail-form';
import type { DeliveryInstructionDetailSectionProps } from './types';

const DeliveryInstructionDetailHoldSection: React.FC<
  DeliveryInstructionDetailSectionProps & { onToggleSwitch: (checked: boolean) => void }
> = ({ control, onToggleSwitch, isReadOnly }) => {
  const readOnly = Boolean(isReadOnly);
  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<DeliveryInstructionDetailFormType, 'waitForConfirmFlag'>,
  ) => {
    if (readOnly) return;
    field.onChange(checked);
    onToggleSwitch(checked);
  };

  return (
    <AccordionItem value={DeliveryInstructionDetailSectionId.HOLD}>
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
                disabled={readOnly}
                onCheckedChange={(checked) => handleSwitchChange(checked, field)}
              />
              <Label htmlFor="waitForConfirmFlag" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('delivery.detail:holdSection.title')}
                  <HintTooltipAuto i18nKey="delivery.detail:holdSection.title" />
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
              <div className="col-span-2">
                <Label htmlFor="waitForConfirmReason" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:holdSection.waitForConfirmReason.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:holdSection.waitForConfirmReason.label" />
                  </span>
                </Label>
                <Textarea
                  id="waitForConfirmReason"
                  rows={3}
                  disabled={readOnly}
                  placeholder={t('delivery.detail:holdSection.waitForConfirmReason.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              </div>
            )}
          />
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default DeliveryInstructionDetailHoldSection;
