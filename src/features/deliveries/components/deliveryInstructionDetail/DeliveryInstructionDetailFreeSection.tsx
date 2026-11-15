import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Label,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { Controller } from 'react-hook-form';

import { DeliveryInstructionDetailSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { DeliveryInstructionDetailSectionProps } from './types';

const DeliveryInstructionDetailFreeSection: React.FC<DeliveryInstructionDetailSectionProps> = ({
  control,
  isReadOnly,
}) => {
  const readOnly = Boolean(isReadOnly);
  return (
    <AccordionItem value={DeliveryInstructionDetailSectionId.FREE}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('delivery.detail:freeSection.title')}
          <HintTooltipAuto i18nKey="delivery.detail:freeSection.title" fallbackHintKey="headText" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Controller
            name="headText10"
            control={control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <Label htmlFor="headText10" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:freeSection.headText10.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:freeSection.headText10.label" />
                  </span>
                </Label>
                <Textarea
                  id="headText10"
                  rows={3}
                  disabled={readOnly}
                  placeholder={t('delivery.detail:freeSection.headText10.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              </div>
            )}
          />
          <Controller
            name="headText11"
            control={control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <Label htmlFor="headText11" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:freeSection.headText11.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:freeSection.headText11.label" />
                  </span>
                </Label>
                <Textarea
                  id="headText11"
                  rows={3}
                  disabled={readOnly}
                  placeholder={t('delivery.detail:freeSection.headText11.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              </div>
            )}
          />
          <Controller
            name="headText12"
            control={control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <Label htmlFor="headText12" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:freeSection.headText12.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:freeSection.headText12.label" />
                  </span>
                </Label>
                <Textarea
                  id="headText12"
                  rows={3}
                  disabled={readOnly}
                  placeholder={t('delivery.detail:freeSection.headText12.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              </div>
            )}
          />
          <Controller
            name="headText13"
            control={control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <Label htmlFor="headText13" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:freeSection.headText13.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:freeSection.headText13.label" />
                  </span>
                </Label>
                <Textarea
                  id="headText13"
                  rows={3}
                  disabled={readOnly}
                  placeholder={t('delivery.detail:freeSection.headText13.placeholder')}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              </div>
            )}
          />
          <Controller
            name="headText14"
            control={control}
            render={({ field }) => (
              <div className="md:col-span-2">
                <Label htmlFor="headText14" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.detail:freeSection.headText14.label')}
                    <HintTooltipAuto i18nKey="delivery.detail:freeSection.headText14.label" />
                  </span>
                </Label>
                <Textarea
                  id="headText14"
                  rows={3}
                  disabled={readOnly}
                  placeholder={t('delivery.detail:freeSection.headText14.placeholder')}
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

export default DeliveryInstructionDetailFreeSection;
