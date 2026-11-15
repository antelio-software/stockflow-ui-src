import { DatePicker, Label, Switch } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller, type ControllerRenderProps } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { DateUtil } from '../../../../../utils/dateUtil';
import type { OrderTriggerEditFormType } from '../../form';

interface OrderTriggerCreateEffectivePeriodSectionProps {
  control: Control<OrderTriggerEditFormType>;
  enableEffectivePeriod: boolean;
  onToggleSwitch: (checked: boolean) => void;
}

const OrderTriggerCreateEffectivePeriodSection: React.FC<
  OrderTriggerCreateEffectivePeriodSectionProps
> = ({ control, enableEffectivePeriod, onToggleSwitch }) => {
  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<OrderTriggerEditFormType, 'enableEffectivePeriod'>,
  ) => {
    field.onChange(checked);
    onToggleSwitch(checked);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Controller
            name="enableEffectivePeriod"
            control={control}
            render={({ field }) => (
              <Switch
                checked={field.value}
                onCheckedChange={(checked) => handleSwitchChange(checked, field)}
              />
            )}
          />
          <Label
            htmlFor="enableEffectivePeriod"
            className="flex text-md font-semibold items-center gap-1"
          >
            <span className="inline-flex items-center gap-1">
              {t('setting.order-triggers:edit.effectivePeriod.enable.label')}
              <HintTooltipAuto i18nKey="setting.order-triggers:edit.effectivePeriod.enable.label" />
            </span>
          </Label>
        </div>

        {enableEffectivePeriod && (
          <div className="flex items-start gap-6 max-md:flex-col max-md:gap-4">
            <div className="flex flex-col max-md:w-full">
              <Controller
                name="enableStartDate"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label htmlFor="enableStartDate" className="text-base">
                      <span className="inline-flex items-center gap-1">
                        {t('setting.order-triggers:edit.effectivePeriod.startDate.label')}
                        <HintTooltipAuto i18nKey="setting.order-triggers:edit.effectivePeriod.startDate.label" />
                      </span>
                    </Label>
                    <DatePicker
                      aria-invalid={!!fieldState.error}
                      id="enableStartDate"
                      className="bg-white w-64 max-md:w-full"
                      placeholder={t(
                        'setting.order-triggers:edit.effectivePeriod.startDate.placeholder',
                      )}
                      date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                      onDateChange={(value) => {
                        const formatted = DateUtil.formatDateToYYYYMMDD(value);
                        field.onChange(formatted ?? null);
                      }}
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      {t('setting.order-triggers:edit.effectivePeriod.startDate.hint')}
                    </p>
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />
            </div>

            <div className="flex flex-col max-md:w-full">
              <Controller
                name="enableEndDate"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label htmlFor="enableEndDate" className="text-base">
                      <span className="inline-flex items-center gap-1">
                        {t('setting.order-triggers:edit.effectivePeriod.endDate.label')}
                        <HintTooltipAuto i18nKey="setting.order-triggers:edit.effectivePeriod.endDate.label" />
                      </span>
                    </Label>
                    <DatePicker
                      aria-invalid={!!fieldState.error}
                      id="enableEndDate"
                      className="bg-white w-64 max-md:w-full"
                      placeholder={t(
                        'setting.order-triggers:edit.effectivePeriod.endDate.placeholder',
                      )}
                      date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                      onDateChange={(value) => {
                        const formatted = DateUtil.formatDateToYYYYMMDD(value);
                        field.onChange(formatted ?? null);
                      }}
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      {t('setting.order-triggers:edit.effectivePeriod.endDate.hint')}
                    </p>
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTriggerCreateEffectivePeriodSection;
