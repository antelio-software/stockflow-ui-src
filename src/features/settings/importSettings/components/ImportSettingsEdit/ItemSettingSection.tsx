import {
  Badge,
  Checkbox,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { t } from 'i18next';
import React from 'react';
import { type Control, Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import systemColumnsData from '../../../../../middlewares/i18n/locales/en/setting/csvsetting-systemcolumns.json';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { FIXED_VALUE_SENTINEL, type ImportSettingEditFormType } from '../../form';

interface SystemColumn {
  SystemName: string;
  RealName: string;
  Required?: boolean;
  Standard: boolean;
  TypeCode: number;
}

interface CodeNameOption {
  code: string;
  name: string;
}

interface CsvColumnOption {
  csvColumnName?: string;
  csvColumnIndex?: number;
}

interface ItemSettingSectionProps {
  control: Control<ImportSettingEditFormType>;
  csvColumns: CsvColumnOption[];
  paymentMethods?: CodeNameOption[];
  transporterCodes?: CodeNameOption[];
}

const resolveFixedValueSelectValue = (
  fixedValue: string | undefined,
  options: CodeNameOption[],
): string | undefined => {
  if (!fixedValue) {
    return undefined;
  }

  const matched = options.find(
    (option) => option.code === fixedValue || option.name === fixedValue,
  );
  return matched?.code ?? fixedValue;
};

/** System items that must NOT show the "Concatenate with the next column" checkbox */
const SYSTEM_ITEMS_HIDE_JOIN_CHECKBOX: readonly string[] = [
  'PaymentMethod',
  'DesiredDeliveryName',
  'DesiredDeliveryTime',
];

const SYSTEM_ITEM_NO_FIXED_VALUE = 'DesiredDeliveryTime';

const SYSTEM_ITEMS_FIXED_VALUE_AS_LIST: readonly string[] = [
  'PaymentMethod',
  'DesiredDeliveryName',
];

const ItemSettingSection: React.FC<ItemSettingSectionProps> = ({
  control,
  csvColumns,
  paymentMethods = [],
  transporterCodes = [],
}) => {
  const { fields } = useFieldArray({
    control,
    name: 'formatSet',
  });

  const { setValue } = useFormContext<ImportSettingEditFormType>();

  const formatSetValues = useWatch({
    control,
    name: 'formatSet',
    defaultValue: [],
  });

  const systemColumns = (systemColumnsData as SystemColumn[]).filter((col) => col.Standard);
  const toCsvSelectValue = (format: ImportSettingEditFormType['formatSet'][number]): string => {
    if (format?.csvColumnName === FIXED_VALUE_SENTINEL) {
      return FIXED_VALUE_SENTINEL;
    }
    if (format?.csvColumnIndex != null) {
      return String(format.csvColumnIndex);
    }
    if (format?.csvColumnName) {
      const matched = csvColumns.find((col) => col.csvColumnName === format.csvColumnName);
      if (matched) {
        return String(matched.csvColumnIndex);
      }
    }
    return '';
  };

  // Find item by layoutOrder
  const findItemByLayoutOrder = (layoutOrder: number): number | null => {
    const index = formatSetValues.findIndex((item) => item?.layoutOrder === layoutOrder);
    return index >= 0 ? index : null;
  };

  // Find the next item by layoutOrder (not by array index)
  const findNextItemByLayoutOrder = (currentLayoutOrder: number): number | null => {
    return findItemByLayoutOrder(currentLayoutOrder + 1);
  };

  // Get linked items starting from a given index (formatSet is ordered by layoutOrder)
  const getLinkedItems = (startIndex: number): number[] => {
    const linked: number[] = [];
    const startLayoutOrder = formatSetValues[startIndex]?.layoutOrder ?? 0;
    let currentLayoutOrder = startLayoutOrder;

    // Find items that are linked by following layoutOrder chain
    let nextIndex = findNextItemByLayoutOrder(currentLayoutOrder);
    while (nextIndex !== null && formatSetValues[nextIndex]?.joinPreviousFieldFlag) {
      linked.push(nextIndex);
      currentLayoutOrder = formatSetValues[nextIndex]?.layoutOrder ?? 0;
      nextIndex = findNextItemByLayoutOrder(currentLayoutOrder);
    }
    return linked;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h3 className="text-md font-semibold">
          <span className="inline-flex items-center gap-1">
            {t('setting.import:edit.itemSetting.title')}
            <HintTooltipAuto i18nKey="setting.import:edit.itemSetting.title" />
          </span>
        </h3>
      </div>

      <div className="space-y-4">
        {fields.map((field, index) => {
          const currentFormat = formatSetValues[index];

          // Skip items that are joined to the previous item (rendered in previous item's box)
          if (currentFormat?.joinPreviousFieldFlag) {
            return null;
          }

          const csvColumnName = currentFormat?.csvColumnName;
          const isFixedValueMode = csvColumnName === FIXED_VALUE_SENTINEL;
          const canSelectFixedValue =
            (currentFormat?.dbColumnName ?? '') !== SYSTEM_ITEM_NO_FIXED_VALUE;
          const currentLayoutOrder = currentFormat?.layoutOrder ?? 0;
          const linkedItems = getLinkedItems(index);
          const totalItemsInGroup = 1 + linkedItems.length; // Current item + linked items
          const canLinkMore = totalItemsInGroup < 4;
          const nextItemIndex = findNextItemByLayoutOrder(currentLayoutOrder);
          const isLinked = linkedItems.length > 0;

          return (
            <div
              key={field.id}
              className="border border-gray-200 rounded-lg p-4 bg-white space-y-4"
            >
              {/* First item: System Item and CSV Item on the same line */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* System Item (fixed input) */}
                <div className="flex flex-col">
                  <Label className="text-base">
                    {(() => {
                      const currentSystemColumn = systemColumns.find(
                        (col) => col.SystemName === currentFormat?.dbColumnName,
                      );
                      return currentSystemColumn?.Required ? (
                        <>
                          <Badge size="sm" className="mr-1.5">
                            {t('common:required')}
                          </Badge>
                          <span className="inline-flex items-center gap-1">
                            {t('setting.import:edit.itemSetting.systemItem.label')}
                            <HintTooltipAuto
                              i18nKey="setting.import:edit.itemSetting.systemItem.label"
                              fallbackHintKey="dbColumnName"
                            />
                          </span>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          {t('setting.import:edit.itemSetting.systemItem.label')}
                          <HintTooltipAuto
                            i18nKey="setting.import:edit.itemSetting.systemItem.label"
                            fallbackHintKey="dbColumnName"
                          />
                        </span>
                      );
                    })()}
                  </Label>
                  <Controller
                    name={`formatSet.${index}.dbColumnName`}
                    control={control}
                    render={({ field: dbField }) => {
                      const currentSystemColumn = systemColumns.find(
                        (col) => col.SystemName === dbField.value,
                      );
                      const label = currentSystemColumn?.RealName ?? dbField.value ?? '';
                      return <Input value={label} disabled readOnly className="bg-gray-100" />;
                    }}
                  />
                </div>

                {/* CSV Item to Link or Fixed Value */}
                <div className="flex flex-col space-y-4">
                  <div className="flex flex-col">
                    <Label className="text-base flex items-center gap-1.5 flex-wrap">
                      {(() => {
                        const currentSystemColumn = systemColumns.find(
                          (col) => col.SystemName === currentFormat?.dbColumnName,
                        );
                        const isRequired = currentSystemColumn?.Required ?? false;
                        return (
                          <>
                            {isRequired && (
                              <Badge size="sm" className="mr-1.5">
                                {t('common:required')}
                              </Badge>
                            )}
                            <span className="inline-flex items-center gap-1">
                              {t('setting.import:edit.itemSetting.csvItem.label')}
                              <HintTooltipAuto
                                i18nKey="setting.import:edit.itemSetting.csvItem.label"
                                fallbackHintKey="csvColumnName"
                              />
                            </span>
                          </>
                        );
                      })()}
                    </Label>
                    <Controller
                      name={`formatSet.${index}.csvColumnName`}
                      control={control}
                      render={({ field: csvField, fieldState }) => (
                        <>
                          <Select
                            value={toCsvSelectValue(currentFormat)}
                            onValueChange={(val) => {
                              if (val === FIXED_VALUE_SENTINEL) {
                                csvField.onChange(val);
                                setValue(`formatSet.${index}.csvColumnIndex`, undefined);
                              } else {
                                const selectedIndex = Number(val);
                                const selectedColumn = csvColumns.find(
                                  (col) => col.csvColumnIndex === selectedIndex,
                                );
                                csvField.onChange(selectedColumn?.csvColumnName || undefined);
                                setValue(
                                  `formatSet.${index}.csvColumnIndex`,
                                  selectedColumn?.csvColumnIndex,
                                );
                                setValue(`formatSet.${index}.fixedValue`, undefined);
                              }
                            }}
                          >
                            <SelectTrigger
                              className="bg-white w-full"
                              clearable
                              value={toCsvSelectValue(currentFormat)}
                              onClear={() => {
                                csvField.onChange(undefined);
                                setValue(`formatSet.${index}.csvColumnIndex`, undefined);
                                setValue(`formatSet.${index}.fixedValue`, undefined);
                              }}
                            >
                              <SelectValue
                                placeholder={t(
                                  'setting.import:edit.itemSetting.csvItem.placeholder',
                                )}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {csvColumns.map((col) => (
                                <SelectItem
                                  key={`${col.csvColumnName}-${col.csvColumnIndex}`}
                                  value={String(col.csvColumnIndex)}
                                >
                                  {col.csvColumnName}
                                </SelectItem>
                              ))}
                              {canSelectFixedValue && (
                                <SelectItem value={FIXED_VALUE_SENTINEL}>
                                  {t(
                                    'setting.import:edit.itemSetting.csvItem.fixedValuePlaceholder',
                                  )}
                                </SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </>
                      )}
                    />
                  </div>
                  {isFixedValueMode && (
                    <div className="flex flex-col">
                      <Label className="text-base flex items-center gap-1.5 flex-wrap">
                        {(() => {
                          const currentSystemColumn = systemColumns.find(
                            (col) => col.SystemName === currentFormat?.dbColumnName,
                          );
                          const isRequired = currentSystemColumn?.Required ?? false;
                          return (
                            <>
                              {isRequired && (
                                <Badge size="sm" className="mr-1.5">
                                  {t('common:required')}
                                </Badge>
                              )}
                              <span>
                                {t('setting.import:edit.itemSetting.csvItem.fixedValueLabel')}
                              </span>
                            </>
                          );
                        })()}
                      </Label>
                      {SYSTEM_ITEMS_FIXED_VALUE_AS_LIST.includes(
                        currentFormat?.dbColumnName ?? '',
                      ) ? (
                        <Controller
                          name={`formatSet.${index}.fixedValue`}
                          control={control}
                          render={({ field: fixedField, fieldState }) => {
                            const opts =
                              currentFormat?.dbColumnName === 'PaymentMethod'
                                ? paymentMethods
                                : transporterCodes;
                            return (
                              <>
                                <Select
                                  value={resolveFixedValueSelectValue(fixedField.value, opts)}
                                  onValueChange={(value) => {
                                    fixedField.onChange(value);
                                  }}
                                >
                                  <SelectTrigger className="bg-white w-full">
                                    <SelectValue
                                      placeholder={t(
                                        'setting.import:edit.itemSetting.csvItem.fixedValueInputPlaceholder',
                                      )}
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {opts.map((opt) => (
                                      <SelectItem key={opt.code} value={opt.code}>
                                        {opt.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                {fieldState.error?.message && (
                                  <p className="mt-1 text-sm text-red-500">
                                    {fieldState.error.message}
                                  </p>
                                )}
                              </>
                            );
                          }}
                        />
                      ) : (
                        <Controller
                          name={`formatSet.${index}.fixedValue`}
                          control={control}
                          render={({ field: fixedField, fieldState }) => (
                            <>
                              <Input
                                {...fixedField}
                                value={fixedField.value || ''}
                                placeholder={t(
                                  'setting.import:edit.itemSetting.csvItem.fixedValueInputPlaceholder',
                                )}
                                className="bg-white"
                              />
                              {fieldState.error?.message && (
                                <p className="mt-1 text-sm text-red-500">
                                  {fieldState.error.message}
                                </p>
                              )}
                            </>
                          )}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Checkbox to link next item (only show if not fixed value mode; hidden for Payment method, Preferred carrier, Preferred delivery time) */}
              {!isFixedValueMode &&
                !SYSTEM_ITEMS_HIDE_JOIN_CHECKBOX.includes(currentFormat?.dbColumnName ?? '') && (
                  <div className="flex items-center gap-2 md:ml-[50%]">
                    <Checkbox
                      id={`joinCheckbox-${index}`}
                      checked={isLinked}
                      disabled={!isLinked && (!canLinkMore || nextItemIndex === null)}
                      onCheckedChange={(checked) => {
                        const value = checked === 'indeterminate' ? false : !!checked;
                        if (value) {
                          // Link: only set joinPreviousFieldFlag, don't modify any other values
                          // The linked item will be rendered inside this item box and keep its own existing values
                          if (nextItemIndex !== null && canLinkMore) {
                            setValue(`formatSet.${nextItemIndex}.joinPreviousFieldFlag`, true);
                          }
                        } else {
                          // Unlink: remove all linked items
                          for (const linkedIdx of linkedItems) {
                            setValue(`formatSet.${linkedIdx}.joinPreviousFieldFlag`, false);
                            setValue(`formatSet.${linkedIdx}.joinText`, '');
                          }
                        }
                      }}
                    />
                    <Label htmlFor={`joinCheckbox-${index}`} className="text-base cursor-pointer">
                      <span className="inline-flex items-center gap-1">
                        {t('setting.import:edit.itemSetting.joinNextColumn.label')}
                        <HintTooltipAuto i18nKey="setting.import:edit.itemSetting.joinNextColumn.label" />
                      </span>
                    </Label>
                  </div>
                )}

              {/* Render linked items */}
              {linkedItems.map((linkedIdx, linkedPos) => {
                const linkedItem = formatSetValues[linkedIdx];
                const isLastLinked = linkedPos === linkedItems.length - 1;
                const linkedLayoutOrder = linkedItem?.layoutOrder ?? 0;
                const nextLinkedIndex = findNextItemByLayoutOrder(linkedLayoutOrder);

                return (
                  <React.Fragment key={fields[linkedIdx]?.id || linkedIdx}>
                    {/* Join text */}
                    <div className="flex flex-col md:ml-[50%]">
                      <Label className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('setting.import:edit.itemSetting.joinText.label')}
                          <HintTooltipAuto i18nKey="setting.import:edit.itemSetting.joinText.label" />
                        </span>
                      </Label>
                      <Controller
                        name={`formatSet.${linkedIdx}.joinText`}
                        control={control}
                        render={({ field: joinTextField }) => (
                          <Input
                            {...joinTextField}
                            value={joinTextField.value || ''}
                            placeholder={t('setting.import:edit.itemSetting.joinText.placeholder')}
                            className="bg-white"
                          />
                        )}
                      />
                    </div>

                    {/* Linked item's CSV column */}
                    <div className="flex flex-col space-y-4 md:ml-[50%]">
                      <div className="flex flex-col">
                        <Label className="text-base flex items-center gap-1.5 flex-wrap">
                          {(() => {
                            const linkedSystemColumn = systemColumns.find(
                              (col) => col.SystemName === linkedItem?.dbColumnName,
                            );
                            const isLinkedRequired = linkedSystemColumn?.Required ?? false;
                            return (
                              <>
                                {isLinkedRequired && (
                                  <Badge size="sm" className="mr-1.5">
                                    {t('common:required')}
                                  </Badge>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  {t('setting.import:edit.itemSetting.csvItem.label')}
                                  <HintTooltipAuto
                                    i18nKey="setting.import:edit.itemSetting.csvItem.label"
                                    fallbackHintKey="csvColumnName"
                                  />
                                </span>
                              </>
                            );
                          })()}
                        </Label>
                        <Controller
                          name={`formatSet.${linkedIdx}.csvColumnName`}
                          control={control}
                          render={({ field: csvField, fieldState }) => {
                            const linkedCanSelectFixedValue =
                              (linkedItem?.dbColumnName ?? '') !== SYSTEM_ITEM_NO_FIXED_VALUE;
                            return (
                              <>
                                <Select
                                  value={toCsvSelectValue(linkedItem)}
                                  onValueChange={(val) => {
                                    if (val === FIXED_VALUE_SENTINEL) {
                                      csvField.onChange(val);
                                      setValue(`formatSet.${linkedIdx}.csvColumnIndex`, undefined);
                                    } else {
                                      const selectedIndex = Number(val);
                                      const selectedColumn = csvColumns.find(
                                        (col) => col.csvColumnIndex === selectedIndex,
                                      );
                                      csvField.onChange(selectedColumn?.csvColumnName || undefined);
                                      setValue(
                                        `formatSet.${linkedIdx}.csvColumnIndex`,
                                        selectedColumn?.csvColumnIndex,
                                      );
                                      setValue(`formatSet.${linkedIdx}.fixedValue`, undefined);
                                    }
                                  }}
                                >
                                  <SelectTrigger
                                    className="bg-white w-full"
                                    clearable
                                    value={toCsvSelectValue(linkedItem)}
                                    onClear={() => {
                                      csvField.onChange(undefined);
                                      setValue(`formatSet.${linkedIdx}.csvColumnIndex`, undefined);
                                      setValue(`formatSet.${linkedIdx}.fixedValue`, undefined);
                                    }}
                                  >
                                    <SelectValue
                                      placeholder={t(
                                        'setting.import:edit.itemSetting.csvItem.placeholder',
                                      )}
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {csvColumns.map((col) => (
                                      <SelectItem
                                        key={`${col.csvColumnName}-${col.csvColumnIndex}`}
                                        value={String(col.csvColumnIndex)}
                                      >
                                        {col.csvColumnName}
                                      </SelectItem>
                                    ))}
                                    {linkedCanSelectFixedValue && (
                                      <SelectItem value={FIXED_VALUE_SENTINEL}>
                                        {t(
                                          'setting.import:edit.itemSetting.csvItem.fixedValuePlaceholder',
                                        )}
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                                {fieldState.error?.message && (
                                  <p className="mt-1 text-sm text-red-500">
                                    {fieldState.error.message}
                                  </p>
                                )}
                              </>
                            );
                          }}
                        />
                      </div>
                      {linkedItem?.csvColumnName === FIXED_VALUE_SENTINEL && (
                        <div className="flex flex-col">
                          <Label className="text-base flex items-center gap-1.5 flex-wrap">
                            {(() => {
                              const linkedSystemColumn = systemColumns.find(
                                (col) => col.SystemName === linkedItem?.dbColumnName,
                              );
                              const isLinkedRequired = linkedSystemColumn?.Required ?? false;
                              return (
                                <>
                                  {isLinkedRequired && (
                                    <Badge size="sm" className="mr-1.5">
                                      {t('common:required')}
                                    </Badge>
                                  )}
                                  <span>
                                    {t('setting.import:edit.itemSetting.csvItem.fixedValueLabel')}
                                  </span>
                                </>
                              );
                            })()}
                          </Label>
                          {SYSTEM_ITEMS_FIXED_VALUE_AS_LIST.includes(
                            linkedItem?.dbColumnName ?? '',
                          ) ? (
                            <Controller
                              name={`formatSet.${linkedIdx}.fixedValue`}
                              control={control}
                              render={({ field: fixedField, fieldState }) => {
                                const opts =
                                  linkedItem?.dbColumnName === 'PaymentMethod'
                                    ? paymentMethods
                                    : transporterCodes;
                                return (
                                  <>
                                    <Select
                                      value={resolveFixedValueSelectValue(fixedField.value, opts)}
                                      onValueChange={(value) => {
                                        fixedField.onChange(value);
                                      }}
                                    >
                                      <SelectTrigger className="bg-white w-full">
                                        <SelectValue
                                          placeholder={t(
                                            'setting.import:edit.itemSetting.csvItem.fixedValueInputPlaceholder',
                                          )}
                                        />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {opts.map((opt) => (
                                          <SelectItem key={opt.code} value={opt.code}>
                                            {opt.name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {fieldState.error?.message && (
                                      <p className="mt-1 text-sm text-red-500">
                                        {fieldState.error.message}
                                      </p>
                                    )}
                                  </>
                                );
                              }}
                            />
                          ) : (
                            <Controller
                              name={`formatSet.${linkedIdx}.fixedValue`}
                              control={control}
                              render={({ field: fixedField, fieldState }) => (
                                <>
                                  <Input
                                    {...fixedField}
                                    value={fixedField.value || ''}
                                    placeholder={t(
                                      'setting.import:edit.itemSetting.csvItem.fixedValueInputPlaceholder',
                                    )}
                                    className="bg-white"
                                  />
                                  {fieldState.error?.message && (
                                    <p className="mt-1 text-sm text-red-500">
                                      {fieldState.error.message}
                                    </p>
                                  )}
                                </>
                              )}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Checkbox to link another item (only on last linked item) */}
                    {isLastLinked && (
                      <div className="flex items-center gap-2 md:ml-[50%]">
                        <Checkbox
                          id={`joinCheckbox-${linkedIdx}`}
                          checked={false}
                          disabled={!canLinkMore || nextLinkedIndex === null}
                          onCheckedChange={(checked) => {
                            const value = checked === 'indeterminate' ? false : !!checked;
                            if (value && nextLinkedIndex !== null && canLinkMore) {
                              // Link: only set joinPreviousFieldFlag, don't modify any other values
                              // The linked item will be rendered inside this item box and keep its own existing values
                              setValue(`formatSet.${nextLinkedIndex}.joinPreviousFieldFlag`, true);
                            }
                          }}
                        />
                        <Label htmlFor={`joinCheckbox-${linkedIdx}`} className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('setting.import:edit.itemSetting.joinNextColumn.label')}
                            <HintTooltipAuto i18nKey="setting.import:edit.itemSetting.joinNextColumn.label" />
                          </span>
                        </Label>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ItemSettingSection;
