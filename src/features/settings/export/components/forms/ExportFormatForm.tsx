import {
  Badge,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ExportCreateFormType } from '../../form';

interface ExportCreateFormatFormProps {
  control: Control<ExportCreateFormType>;
  /** When true, the type (exportFormatType) field is read-only and grayed out (e.g. on edit screen). */
  typeDisabled?: boolean;
}

export const ExportCreateFormatForm: React.FC<ExportCreateFormatFormProps> = ({
  control,
  typeDisabled = false,
}) => {
  const exportFormatTypeOptions = [
    { value: 'Order', label: t('setting.export:table.type.order') },
    { value: 'ItemPO', label: t('setting.export:table.type.itemPo') },
    { value: 'Inventory', label: t('setting.export:table.type.inventory') },
  ];

  const exportEncodingOptions = [
    { value: 'utf-8', label: t('setting.export:table.encoding.utf8') },
    { value: 'utf-16', label: t('setting.export:table.encoding.utf16') },
  ];

  const exportDelimiterOptions = [
    { value: 'c', label: t('setting.export:table.delimiter.comma') },
    { value: 't', label: t('setting.export:table.delimiter.tab') },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h3 className="text-md font-semibold">
          <span className="inline-flex items-center gap-1">
            {t('setting.export:create.form.title')}
            <HintTooltipAuto i18nKey="setting.export:create.form.title" />
          </span>
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Controller
          name="exportFormatType"
          control={control}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label htmlFor="exportFormatType" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.export:create.form.type.label')}
                  <HintTooltipAuto
                    i18nKey="setting.export:create.form.type.label"
                    fallbackHintKey="exportFormatType"
                  />
                </span>
              </Label>
              <Select value={field.value} onValueChange={field.onChange} disabled={typeDisabled}>
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id="exportFormatType"
                  className={typeDisabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
                >
                  <SelectValue placeholder={t('setting.export:create.form.type.placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  {exportFormatTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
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

        <div className="hidden md:block" />

        <div className="md:col-span-2">
          <Controller
            name="exportFormatName"
            control={control}
            render={({ field, fieldState }) => (
              <div className="space-y-2">
                <Label htmlFor="exportFormatName" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('setting.export:create.form.formatName.label')}
                    <HintTooltipAuto
                      i18nKey="setting.export:create.form.formatName.label"
                      fallbackHintKey="exportFormatName"
                    />
                  </span>
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="exportFormatName"
                  {...field}
                  placeholder={t('setting.export:create.form.formatName.placeholder')}
                  className="bg-white"
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />
        </div>

        <div className="md:col-span-2">
          <Controller
            name="systemMemo"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="systemMemo" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('setting.export:create.form.memo.label')}
                    <HintTooltipAuto i18nKey="setting.export:create.form.memo.label" />
                  </span>
                </Label>
                <Textarea
                  id="systemMemo"
                  {...field}
                  value={field.value || ''}
                  placeholder={t('setting.export:create.form.memo.placeholder')}
                  className="bg-white min-h-[50px]"
                />
              </div>
            )}
          />
        </div>

        <Controller
          name="characterEncoding"
          control={control}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label htmlFor="characterEncoding" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.export:create.form.characterEncoding.label')}
                  <HintTooltipAuto
                    i18nKey="setting.export:create.form.characterEncoding.label"
                    fallbackHintKey="characterEncoding"
                  />
                </span>
              </Label>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id="characterEncoding"
                  className="bg-white"
                >
                  <SelectValue
                    placeholder={t('setting.export:create.form.characterEncoding.placeholder')}
                  />
                </SelectTrigger>
                <SelectContent>
                  {exportEncodingOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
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

        <Controller
          name="csvSeparateType"
          control={control}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label htmlFor="csvSeparateType" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.export:create.form.delimiter.label')}
                  <HintTooltipAuto
                    i18nKey="setting.export:create.form.delimiter.label"
                    fallbackHintKey="csvSeparateType"
                  />
                </span>
              </Label>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id="csvSeparateType"
                  className="bg-white"
                >
                  <SelectValue
                    placeholder={t('setting.export:create.form.delimiter.placeholder')}
                  />
                </SelectTrigger>
                <SelectContent>
                  {exportDelimiterOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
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
  );
};
