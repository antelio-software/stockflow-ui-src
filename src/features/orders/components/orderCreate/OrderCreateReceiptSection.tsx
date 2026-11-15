import { Label, Switch } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { Controller } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { SectionProps } from '../types';

const OrderReceiptSection: React.FC<SectionProps> = ({ control }) => {
  return (
    <div className="py-4">
      <Controller
        name="isIssueReceipt"
        control={control}
        render={({ field }) => (
          <div className="flex items-end gap-3">
            <Switch
              id="isIssueReceipt"
              name="isIssueReceipt"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
            <Label htmlFor="isIssueReceipt" className="text-md font-semibold leading-none">
              <span className="inline-flex items-center gap-1">
                {t('order.create:form.receiptSection.isIssueReceipt.label')}
                <HintTooltipAuto i18nKey="order.create:form.receiptSection.isIssueReceipt.label" />
              </span>
            </Label>
          </div>
        )}
      />
      <p className="mt-2 text-sm text-gray-500">
        {t('order.create:form.receiptSection.receiptDetailHint')}
      </p>
    </div>
  );
};

export default OrderReceiptSection;
