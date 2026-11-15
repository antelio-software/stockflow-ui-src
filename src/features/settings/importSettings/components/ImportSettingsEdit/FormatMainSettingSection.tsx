import {
  Badge,
  Checkbox,
  Combobox,
  HintTooltip,
  Input,
  Label,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { type Control, Controller } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { InternalShopSummaryDto } from '../../../shops/dto';
import { shopsToComboboxOptions } from '../../../shops/shopComboboxOptions';
import type { ImportSettingEditFormType } from '../../form';

interface FormatMainSettingSectionProps {
  control: Control<ImportSettingEditFormType>;
  shops: InternalShopSummaryDto[];
}

const FormatMainSettingSection: React.FC<FormatMainSettingSectionProps> = ({ control, shops }) => {
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h3 className="text-md font-semibold">
          <span className="inline-flex items-center gap-1">
            {t('setting.import:edit.formatMainSetting.title')}
            <HintTooltipAuto i18nKey="setting.import:edit.formatMainSetting.title" />
          </span>
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shop (EC) */}
        <div className="col-span-1 md:col-span-2">
          <Controller
            name="custShopCode"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="custShopCode" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('setting.import:edit.formatMainSetting.shop.label')}
                    <HintTooltip
                      description={t('hint-tooltip:custShopCode.description')}
                      linkLabel={t('hint-tooltip:custShopCode.linkLabel')}
                      linkUrl={t('hint-tooltip:custShopCode.linkUrl')}
                      linkTarget="_blank"
                    />
                  </span>
                </Label>
                <Combobox
                  aria-invalid={!!fieldState.error}
                  id="custShopCode"
                  name="custShopCode"
                  className="bg-white w-full"
                  options={shopComboboxOptions}
                  value={field.value ?? ''}
                  onValueChange={field.onChange}
                  placeholder={t('setting.import:edit.formatMainSetting.shop.placeholder')}
                  searchPlaceholder={t('setting.import:edit.formatMainSetting.shop.placeholder')}
                  emptyMessage={t('common:shopCombobox.emptyMessage')}
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
        </div>

        {/* Format Name */}
        <div className="col-span-1 md:col-span-2">
          <Controller
            name="importFormatname"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="importFormatname" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('setting.import:edit.formatMainSetting.formatName.label')}
                    <HintTooltipAuto i18nKey="setting.import:edit.formatMainSetting.formatName.label" />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="importFormatname"
                  {...field}
                  placeholder={t('setting.import:edit.formatMainSetting.formatName.placeholder')}
                  className="bg-white"
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
        </div>

        {/* Memo */}
        <div className="col-span-1 md:col-span-2">
          <Controller
            name="systemMemo"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col">
                <Label htmlFor="systemMemo" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('setting.import:edit.formatMainSetting.memo.label')}
                    <HintTooltipAuto i18nKey="setting.import:edit.formatMainSetting.memo.label" />
                  </span>
                </Label>
                <Textarea
                  id="systemMemo"
                  {...field}
                  value={field.value || ''}
                  placeholder={t('setting.import:edit.formatMainSetting.memo.placeholder')}
                  className="bg-white min-h-[100px]"
                />
              </div>
            )}
          />
        </div>

        {/* Header record and same-SKU checkboxes */}
        <div className="col-span-1 md:col-span-2">
          <div className="pt-2 flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
            <Controller
              name="headerColumnTextFlag"
              control={control}
              render={({ field }) => (
                <div className="flex items-center">
                  <Checkbox
                    id="headerColumnTextFlag"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <Label htmlFor="headerColumnTextFlag" className="text-base cursor-pointer ml-2">
                    <span className="inline-flex items-center gap-1">
                      {t('setting.import:edit.formatMainSetting.headerRecord.label')}
                      <HintTooltipAuto i18nKey="setting.import:edit.formatMainSetting.headerRecord.label" />
                    </span>
                  </Label>
                </div>
              )}
            />

            <Controller
              name="sameSKUImportFlag"
              control={control}
              render={({ field }) => (
                <div className="flex items-center">
                  <Checkbox
                    id="sameSKUImportFlag"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <Label htmlFor="sameSKUImportFlag" className="text-base cursor-pointer ml-2">
                    <span className="inline-flex items-center gap-1">
                      {t('setting.import:edit.formatMainSetting.sameSKU.label')}
                      <HintTooltipAuto i18nKey="setting.import:edit.formatMainSetting.sameSKU.label" />
                    </span>
                  </Label>
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormatMainSettingSection;
