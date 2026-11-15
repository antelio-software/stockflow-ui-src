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
import type { InternalShopSummaryDto } from '../../../shops/dto';
import { shopsToComboboxOptions } from '../../../shops/shopComboboxOptions';
import type { InternalGetTransporterResponseDto } from '../../../transporters/dto';
import type { InternalGetDeliveryTimeResponseDto } from '../../dtos/dto';
import type { DeliveryTimesCreateFormValues } from '../../form';

const FormFieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message || message.trim().length === 0) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

interface DeliveryTimesCreateFormProps {
  control: Control<DeliveryTimesCreateFormValues>;
  shops: InternalShopSummaryDto[];
  transporters: InternalGetTransporterResponseDto[];
  deliveryTimes: InternalGetDeliveryTimeResponseDto[];
}

export const DeliveryTimesCreateForm: React.FC<DeliveryTimesCreateFormProps> = ({
  control,
  shops,
  transporters,
  deliveryTimes,
}) => {
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  return (
    <div className="flex flex-col gap-6 text-left">
      <div className="w-full md:w-1/2">
        <Controller
          name="custShopCode"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label
                htmlFor="delivery-times-shop"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <Badge size="sm">{t('common:required')}</Badge>
                {t('setting.delivery-times:create.form.shop.label')}
                <HintTooltip
                  description={t('hint-tooltip:custShopCode.description')}
                  linkLabel={t('hint-tooltip:custShopCode.linkLabel')}
                  linkUrl={t('hint-tooltip:custShopCode.linkUrl')}
                  linkTarget="_blank"
                />
              </Label>
              <Combobox
                aria-invalid={!!fieldState.error}
                id="delivery-times-shop"
                name="custShopCode"
                className="mt-2 bg-white w-1/2 max-sm:w-full rounded-xs"
                options={shopComboboxOptions}
                value={field.value ?? ''}
                onValueChange={field.onChange}
                placeholder={t('setting.delivery-times:create.form.shop.placeholder')}
                searchPlaceholder={t('setting.delivery-times:create.form.shop.placeholder')}
                emptyMessage={t('common:shopCombobox.emptyMessage')}
              />
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>

      <div className="w-full md:w-1/2">
        <Controller
          name="transporterCode"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label
                htmlFor="delivery-times-transporter"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <Badge size="sm">{t('common:required')}</Badge>
                {t('setting.delivery-times:create.form.transporter.label')}
                <HintTooltip
                  description={t('hint-tooltip:transporterCode.description')}
                  linkTarget="_blank"
                />
              </Label>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id="delivery-times-transporter"
                  className="mt-2 bg-white w-1/2 max-sm:w-full rounded-xs"
                >
                  <SelectValue
                    placeholder={t('setting.delivery-times:create.form.transporter.placeholder')}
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

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="flex-1">
          <Controller
            name="deliveryTimeNameFrom"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label
                  htmlFor="delivery-times-from"
                  className="text-base font-medium text-gray-800 flex items-center gap-2"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.delivery-times:create.form.deliveryTimeFrom.label')}
                  <HintTooltip
                    description={t('hint-tooltip:deliveryTimeNameFrom.description')}
                    linkLabel={t('hint-tooltip:deliveryTimeNameFrom.linkLabel')}
                    linkUrl={t('hint-tooltip:deliveryTimeNameFrom.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="delivery-times-from"
                  className="mt-2 bg-white w-full rounded-xs"
                  placeholder={t('setting.delivery-times:create.form.deliveryTimeFrom.placeholder')}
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
            name="deliveryTimeCodeTo"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label
                  htmlFor="delivery-times-to"
                  className="text-base font-medium text-gray-800 flex items-center gap-2"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.delivery-times:create.form.deliveryTimeTo.label')}
                  <HintTooltip
                    description={t('hint-tooltip:deliveryTimeCodeTo.description')}
                    linkLabel={t('hint-tooltip:deliveryTimeCodeTo.linkLabel')}
                    linkUrl={t('hint-tooltip:deliveryTimeCodeTo.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id="delivery-times-to"
                    className="mt-2 bg-white w-full rounded-xs"
                  >
                    <SelectValue
                      placeholder={t(
                        'setting.delivery-times:create.form.deliveryTimeTo.placeholder',
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryTimes.map((deliveryTime) => (
                      <SelectItem
                        key={deliveryTime.deliveryTimeCode}
                        value={deliveryTime.deliveryTimeCode}
                      >
                        {deliveryTime.deliveryTimeName || deliveryTime.deliveryTimeCode}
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
