import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AddIcon,
  Badge,
  Button,
  HintTooltip,
  Input,
  Label,
  Switch,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { ItemUpdateSectionId } from '.';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { itemApi } from '../../api';
import type { UpdateItemFormType } from '../../form';

interface ItemSetSectionProps {
  control: Control<UpdateItemFormType>;
  originalSetItems?: Array<{
    itemNo: string;
    itemName: string;
    qtyInSet: number;
    salesPageURL?: string;
  }>;
}

export const ItemSetSection: React.FC<ItemSetSectionProps> = ({ control, originalSetItems }) => {
  const { setValue, getValues } = useFormContext<UpdateItemFormType>();
  const {
    itemNoList,
    displayList,
    isLoading: isItemNoLoading,
    isFetching,
    isSearching,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
  } = useItemSearch();

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'setItems',
  });

  const setItems = useWatch({
    control,
    name: 'setItems',
  });

  const handleAddItem = () => {
    append({ itemNo: '', itemName: '', quantity: 1, salesPageURL: '', isNew: true });
  };

  const handleItemSelect = async (index: number, itemNo: string) => {
    const selectedFromList = itemNoList.find((item) => item.code === itemNo);
    if (!selectedFromList) {
      update(index, {
        ...setItems?.[index],
        itemNo: '',
        itemName: '',
        salesPageURL: '',
        itemTypeCode: undefined,
      });
      toast.error(t('item.update:form.itemSetSection.validation.invalidItem'));
      return;
    }

    const isDuplicate = setItems?.some(
      (item, itemIndex) => itemIndex !== index && item?.itemNo === selectedFromList.code,
    );
    if (isDuplicate) {
      update(index, {
        ...setItems?.[index],
        itemNo: '',
        itemName: '',
        salesPageURL: '',
        itemTypeCode: undefined,
      });
      toast.error(t('item.update:form.itemSetSection.validation.duplicateItem'));
      return;
    }

    try {
      const detail = await itemApi.getItem(itemNo);
      update(index, {
        ...setItems?.[index],
        itemNo: selectedFromList.code,
        itemName: selectedFromList.name || '',
        salesPageURL: detail.salesPageURL,
        itemTypeCode: detail.itemTypeCode,
      });
    } catch {
      update(index, {
        ...setItems?.[index],
        itemNo: selectedFromList.code,
        itemName: selectedFromList.name || '',
        salesPageURL: '',
        itemTypeCode: undefined,
      });
    }
  };

  const handleRemoveItem = (index: number) => {
    const itemToRemove = setItems?.[index];

    // If this item exists in the original set items, track its removal
    if (
      itemToRemove?.itemNo &&
      originalSetItems?.some((original) => original.itemNo === itemToRemove.itemNo)
    ) {
      const currentRemoveList = getValues('removeSetItemNos') || [];
      // Only add if not already in the list
      if (!currentRemoveList.includes(itemToRemove.itemNo)) {
        setValue('removeSetItemNos', [...currentRemoveList, itemToRemove.itemNo]);
      }
    }

    remove(index);
  };

  return (
    <AccordionItem value={ItemUpdateSectionId.ITEM_SET_SECTION}>
      <div className="flex items-center justify-between">
        <Controller
          name="setItemFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="setItemFlag" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('item.update:form.itemSetSection.title')}
                  <HintTooltipAuto i18nKey="item.update:form.itemSetSection.title" />
                </span>
              </Label>
              <Switch id="setItemFlag" name="setItemFlag" checked={field.value} disabled />
            </div>
          )}
        />
        <AccordionTrigger size="lg" iconPosition="end" disabled />
      </div>

      <AccordionContent>
        {isItemNoLoading || isFetching ? (
          <Loading />
        ) : (
          <div className="flex flex-col gap-2 p-4 bg-gray-50 rounded-lg">
            {fields.map((field, index) => {
              const isNew = field.isNew === true;
              return (
                <div
                  key={field.id}
                  className="rounded bg-white flex flex-col md:flex-row md:items-center w-full min-w-0 border border-solid"
                >
                  <div className="items-center gap-6 max-md:gap-4 px-5 max-md:px-4 py-6 max-md:py-4 grow flex flex-wrap max-md:flex-col min-w-0 overflow-hidden">
                    {/* Image */}
                    <div className="w-24 max-md:w-full max-md:flex max-md:justify-center shrink-0 items-start flex relative">
                      <ItemThumbnail
                        salesPageURL={field.salesPageURL}
                        itemTypeCode={field.itemTypeCode}
                        displayItemName={field.itemName}
                      />
                    </div>

                    {/* Item No Field: read-only for original, Combobox for newly added */}
                    <div className="w-1/4 max-md:w-full min-w-0 overflow-hidden">
                      <Controller
                        name={`setItems.${index}.itemNo`}
                        control={control}
                        render={({ field: itemField, fieldState }) => (
                          <>
                            <Badge size="sm" className="mr-1.5">
                              {t('common:required')}
                            </Badge>
                            <Label htmlFor={`setItems.${index}.itemNo`} className="text-base">
                              <span className="inline-flex items-center gap-1">
                                {t('item.update:form.itemSetSection.itemNo.label')}
                                <HintTooltipAuto i18nKey="item.update:form.itemSetSection.itemNo.label" />
                              </span>
                            </Label>
                            {isNew ? (
                              <ComboboxWithResolvedValue
                                aria-invalid={!!fieldState.error}
                                name={`setItems.${index}.itemNo`}
                                placeholder={t(
                                  'item.update:form.itemSetSection.itemNo.placeholder',
                                )}
                                value={itemField.value || ''}
                                onValueChange={(value) => {
                                  itemField.onChange(value);
                                  if (!value) {
                                    update(index, {
                                      ...fields[index],
                                      itemNo: '',
                                      itemName: '',
                                      quantity: fields[index]?.quantity ?? 0,
                                    });
                                    return;
                                  }
                                  void handleItemSelect(index, value);
                                }}
                                options={displayList.map((item) => ({
                                  value: item.code || '',
                                  label: item.code || '',
                                }))}
                                onSearchChange={handleItemNoSearchChange}
                                isLoading={isSearching}
                                className="w-full min-w-0 truncate"
                                emptyMessage={t(
                                  'item.update:form.itemSetSection.itemNo.emptyMessage',
                                )}
                              />
                            ) : (
                              <Input
                                aria-invalid={!!fieldState.error}
                                id={`setItems.${index}.itemNo`}
                                value={itemField.value || ''}
                                disabled
                                className="bg-gray-100 cursor-not-allowed w-full min-w-0 truncate"
                              />
                            )}
                            {fieldState.error && (
                              <p className="mt-1 text-sm text-red-500">
                                {fieldState.error.message}
                              </p>
                            )}
                          </>
                        )}
                      />
                    </div>

                    {/* Item Name Field: read-only for original, Combobox for newly added */}
                    <div className="flex-1 max-md:w-full min-w-0 overflow-hidden">
                      <Controller
                        name={`setItems.${index}.itemName`}
                        control={control}
                        render={({ field: nameField }) => (
                          <>
                            <Label htmlFor={`setItems.${index}.itemName`} className="text-base">
                              <span className="inline-flex items-center gap-1">
                                {t('item.update:form.itemSetSection.itemName.label')}
                                <HintTooltipAuto i18nKey="item.update:form.itemSetSection.itemName.label" />
                              </span>
                            </Label>
                            {isNew ? (
                              <ComboboxWithResolvedValue
                                name={`setItems.${index}.itemName`}
                                placeholder={t(
                                  'item.update:form.itemSetSection.itemName.placeholder',
                                )}
                                value={setItems?.[index]?.itemNo || ''}
                                onValueChange={(code) => {
                                  if (!code) {
                                    update(index, {
                                      ...fields[index],
                                      itemNo: '',
                                      itemName: '',
                                      quantity: fields[index]?.quantity ?? 0,
                                    });
                                    return;
                                  }
                                  const selectedFromList = itemNoList.find(
                                    (item) => item.code === code,
                                  );
                                  if (selectedFromList) {
                                    nameField.onChange(selectedFromList.name || '');
                                    void handleItemSelect(index, selectedFromList.code);
                                  }
                                }}
                                options={displayList
                                  .filter((item) => !!item.code && !!item.name)
                                  .map((item) => ({
                                    value: item.code,
                                    label: item.name || '',
                                  }))}
                                onSearchChange={handleItemNameSearchChange}
                                isLoading={isSearching}
                                className="w-full min-w-0 truncate"
                                emptyMessage={t(
                                  'item.update:form.itemSetSection.itemName.emptyMessage',
                                )}
                              />
                            ) : (
                              <Input
                                id={`setItems.${index}.itemName`}
                                value={nameField.value || ''}
                                disabled
                                className="bg-gray-100 cursor-not-allowed w-full min-w-0 truncate"
                              />
                            )}
                          </>
                        )}
                      />
                    </div>

                    {/* Quantity Field */}
                    <div className="w-28 max-md:w-full shrink-0">
                      <Controller
                        name={`setItems.${index}.quantity`}
                        control={control}
                        render={({ field: qtyField, fieldState }) => (
                          <>
                            <Badge size="sm" className="mr-1.5">
                              {t('common:required')}
                            </Badge>
                            <Label
                              htmlFor={`setItems.${index}.quantity`}
                              className="flex items-center gap-2 text-base"
                            >
                              {t('item.update:form.itemSetSection.quantity.label')}
                              <HintTooltip description={t('hint-tooltip:qtyInSet.description')} />
                            </Label>
                            <Input
                              aria-invalid={!!fieldState.error}
                              id={`setItems.${index}.quantity`}
                              type="number"
                              value={qtyField.value?.toString() || ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                qtyField.onChange(value === '' ? 1 : Number.parseFloat(value));
                              }}
                              placeholder={t(
                                'item.update:form.itemSetSection.quantity.placeholder',
                              )}
                            />
                            {fieldState.error && (
                              <p className="mt-1 text-sm text-red-500">
                                {fieldState.error.message}
                              </p>
                            )}
                          </>
                        )}
                      />
                    </div>
                  </div>

                  {/* Delete Button: right on desktop; on mobile, line above + centered caption at bottom */}
                  <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
                    <button
                      type="button"
                      className="flex w-8 shrink-0 items-center justify-center self-stretch border-l cursor-pointer hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
                      onClick={() => handleRemoveItem(index)}
                      aria-label={t('item.update:form.itemSetSection.deleteButton')}
                    >
                      <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
                        {t('item.update:form.itemSetSection.deleteButton')}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
            {/* No items message */}
            {fields.length === 0 && (
              <p className="mt-1 text-sm text-red-500">
                {t('item.update:form.itemSetSection.validation.minItems')}
              </p>
            )}

            {/* Add Product Button */}
            <div className="mt-2">
              <Button
                type="button"
                variant="outline"
                className="mt-2 inline-flex px-4 py-2 border border-dashed"
                onClick={handleAddItem}
              >
                <AddIcon className="w-4 h-4 text-gray-500" />
                <span className="text-gray-500">
                  {t('item.update:form.itemSetSection.addButton')}
                </span>
              </Button>
            </div>
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
};

export default ItemSetSection;
