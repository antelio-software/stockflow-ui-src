import {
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
import type { InternalTriggerConditionConcatTypeDto } from '../../dto';
import type { OrderTriggerEditFormType } from '../../form';

interface OrderTriggerCreateBasicInfoSectionProps {
  control: Control<OrderTriggerEditFormType>;
  shops: InternalShopSummaryDto[];
  conditionConcatTypes: InternalTriggerConditionConcatTypeDto[];
}

const OrderTriggerCreateBasicInfoSection: React.FC<OrderTriggerCreateBasicInfoSectionProps> = ({
  control,
  shops,
  conditionConcatTypes,
}) => {
  const shopComboboxOptions = useMemo(
    () => [
      ...shopsToComboboxOptions(shops),
      {
        value: 'all',
        label: t('setting.order-triggers:create.basicInfo.custShopCode.allShops', {
          defaultValue: 'Add to all Shops',
        }),
      },
    ],
    [shops],
  );
  return (
    <div className="space-y-4">
      <h3 className="text-md font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('setting.order-triggers:edit.basicInfo.title')}
          <HintTooltipAuto i18nKey="setting.order-triggers:edit.basicInfo.title" />
        </span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="col-span-1 md:col-span-2">
          <Controller
            name="custShopCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="custShopCode" className="text-base flex items-center gap-1">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('setting.order-triggers:edit.basicInfo.custShopCode.label')}
                  <HintTooltip description={t('hint-tooltip:custShopCode.description')} />
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  id="custShopCode"
                  name="custShopCode"
                  className="bg-white w-full"
                  options={shopComboboxOptions}
                  value={field.value ?? ''}
                  onValueChange={field.onChange}
                  placeholder={t('setting.order-triggers:edit.basicInfo.custShopCode.placeholder')}
                  searchPlaceholder={t(
                    'setting.order-triggers:edit.basicInfo.custShopCode.placeholder',
                  )}
                  emptyMessage={t('common:shopCombobox.emptyMessage')}
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
        </div>

        <div className="col-span-1">
          <Controller
            name="triggerName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="triggerName" className="text-base flex items-center gap-1">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('setting.order-triggers:edit.basicInfo.triggerName.label')}
                  <HintTooltip
                    description={t('hint-tooltip:triggerName.description')}
                    linkLabel={t('hint-tooltip:triggerName.linkLabel')}
                    linkUrl={t('hint-tooltip:triggerName.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="triggerName"
                  value={field.value}
                  onChange={field.onChange}
                  maxLength={60}
                  placeholder={t('setting.order-triggers:edit.basicInfo.triggerName.placeholder')}
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
        </div>

        <div className="col-span-1">
          <Controller
            name="triggerComparisonConcatTypeCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label
                  htmlFor="triggerComparisonConcatTypeCode"
                  className="text-base flex items-center gap-1"
                >
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('setting.order-triggers:edit.basicInfo.triggerComparisonConcatTypeCode.label')}
                  <HintTooltip
                    description={t('hint-tooltip:triggerComparisonConcatTypeCode.description')}
                    linkLabel={t('hint-tooltip:triggerComparisonConcatTypeCode.linkLabel')}
                    linkUrl={t('hint-tooltip:triggerComparisonConcatTypeCode.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id="triggerComparisonConcatTypeCode"
                    className="bg-white w-full"
                  >
                    <SelectValue
                      placeholder={t(
                        'setting.order-triggers:edit.basicInfo.triggerComparisonConcatTypeCode.placeholder',
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionConcatTypes.map((type) => (
                      <SelectItem
                        key={type.triggerComparisonConcatTypeCode}
                        value={type.triggerComparisonConcatTypeCode}
                      >
                        {type.triggerComparisonConcatTypeName}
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
      </div>
    </div>
  );
};

export default OrderTriggerCreateBasicInfoSection;
