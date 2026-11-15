import {
  ArrowCrossIcon,
  Badge,
  Combobox,
  HintTooltip,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { type Control, Controller } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { InternalShopSummaryDto } from '../../../shops/dto';
import { shopsToComboboxOptions } from '../../../shops/shopComboboxOptions';
import type { InternalGetTransporterResponseDto } from '../../../transporters/dto';
import type { DeliveryMethodsCreateFormValues } from '../../form';

const FormFieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message || message.trim().length === 0) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

interface DeliveryMethodsCreateFormProps {
  control: Control<DeliveryMethodsCreateFormValues>;
  shops: InternalShopSummaryDto[];
  transporters: InternalGetTransporterResponseDto[];
}

export const DeliveryMethodsCreateForm: React.FC<DeliveryMethodsCreateFormProps> = ({
  control,
  shops,
  transporters,
}) => {
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  return (
    <div className="flex flex-col gap-4 text-left md:gap-6">
      <div className="w-full md:w-1/2">
        <Controller
          name="custShopCode"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label
                htmlFor="delivery-methods-shop"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <Badge size="sm">{t('common:required')}</Badge>
                {t('setting.delivery-methods:create.form.shop.label')}
                <HintTooltip
                  description={t('hint-tooltip:custShopCode.description')}
                  linkLabel={t('hint-tooltip:custShopCode.linkLabel')}
                  linkUrl={t('hint-tooltip:custShopCode.linkUrl')}
                  linkTarget="_blank"
                />
              </Label>
              <Combobox
                aria-invalid={!!fieldState.error}
                id="delivery-methods-shop"
                name="custShopCode"
                className="mt-2 bg-white w-full rounded-xs md:w-1/2"
                options={shopComboboxOptions}
                value={field.value ?? ''}
                onValueChange={field.onChange}
                placeholder={t('setting.delivery-methods:create.form.shop.placeholder')}
                searchPlaceholder={t('setting.delivery-methods:create.form.shop.placeholder')}
                emptyMessage={t('common:shopCombobox.emptyMessage')}
              />
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="flex-1">
          <Controller
            name="transporterNameFrom"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label
                  htmlFor="delivery-methods-transporter-from"
                  className="text-base font-medium text-gray-800"
                >
                  <span className="inline-flex items-center gap-1">
                    {t('setting.delivery-methods:create.form.transporterFrom.label')}
                    <HintTooltipAuto i18nKey="setting.delivery-methods:create.form.transporterFrom.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="delivery-methods-transporter-from"
                  className="mt-2 bg-white w-full rounded-xs"
                  placeholder={t(
                    'setting.delivery-methods:create.form.transporterFrom.placeholder',
                  )}
                  {...field}
                />
                <FormFieldError message={fieldState.error?.message} />
              </>
            )}
          />
        </div>

        <div className="flex items-center justify-center text-gray-600 md:pt-10.5">
          <ArrowCrossIcon className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <Controller
            name="transporterCodeTo"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label
                  htmlFor="delivery-methods-transporter-to"
                  className="text-base font-medium text-gray-800 flex items-center gap-2"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.delivery-methods:create.form.transporterTo.label')}
                  <HintTooltipAuto i18nKey="setting.delivery-methods:create.form.transporterTo.label" />
                </Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id="delivery-methods-transporter-to"
                    className="mt-2 bg-white w-full rounded-xs"
                  >
                    <SelectValue
                      placeholder={t(
                        'setting.delivery-methods:create.form.transporterTo.placeholder',
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {transporters.map((transporter) => (
                      <SelectItem key={transporter.code} value={transporter.code}>
                        {transporter.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormFieldError message={fieldState.error?.message} />
              </>
            )}
          />
        </div>
      </div>
    </div>
  );
};
