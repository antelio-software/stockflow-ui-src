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
import {
  type Control,
  Controller,
  type ControllerRenderProps,
  useFieldArray,
  useWatch,
} from 'react-hook-form';
import { ItemCreateSectionId } from '.';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { itemApi } from '../../api';
import type { CreateItemFormType } from '../../form';

interface ItemSetSectionProps {
  control: Control<CreateItemFormType>;
  onToggleSwitch: (checked: boolean) => void;
}

export const ItemSetSection: React.FC<ItemSetSectionProps> = ({ control, onToggleSwitch }) => {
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

  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<CreateItemFormType, 'setItemFlag'>,
  ) => {
    field.onChange(checked);
    onToggleSwitch(checked);

    if (checked && setItems && setItems?.length === 0) {
      append({ itemNo: '', itemName: '', quantity: 1, salesPageURL: '' });
    }
  };

  const handleAddItem = () => {
    append({ itemNo: '', itemName: '', quantity: 1, salesPageURL: '' });
  };

  const handleRemoveItem = (index: number) => {
    remove(index);
  };

  const handleItemSelect = async (index: number, itemNo: string) => {
    const selectedFromList = itemNoList.find((item) => item.code === itemNo);
    if (!selectedFromList) {
      update(index, {
        ...setItems?.[index],
        itemNo: '',
        itemName: '',
        quantity: setItems?.[index]?.quantity || 1,
        salesPageURL: '',
        itemTypeCode: undefined,
      });
      toast.error(t('item.create:form.itemSetSection.validation.invalidItem'));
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
        quantity: setItems?.[index]?.quantity || 1,
        salesPageURL: '',
        itemTypeCode: undefined,
      });
      toast.error(t('item.create:form.itemSetSection.validation.duplicateItem'));
      return;
    }

    try {
      const detail = await itemApi.getItem(itemNo);
      update(index, {
        itemNo: selectedFromList.code,
        itemName: selectedFromList.name || '',
        quantity: setItems?.[index]?.quantity || 1,
        salesPageURL: detail.salesPageURL,
        itemTypeCode: detail.itemTypeCode,
      });
    } catch {
      update(index, {
        itemNo: selectedFromList.code,
        itemName: selectedFromList.name || '',
        quantity: setItems?.[index]?.quantity || 1,
        salesPageURL: '',
        itemTypeCode: undefined,
      });
    }
  };

  return (
    <AccordionItem value={ItemCreateSectionId.ITEM_SET_SECTION}>
      <div className="flex items-center justify-between">
        <Controller
          name="setItemFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="setItemFlag" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('item.create:form.itemSetSection.title')}
                  <HintTooltipAuto i18nKey="item.create:form.itemSetSection.title" />
                </span>
              </Label>
              <Switch
                id="setItemFlag"
                name="setItemFlag"
                checked={field.value}
                onCheckedChange={(checked) => handleSwitchChange(checked, field)}
              />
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
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded bg-white flex flex-col md:flex-row md:items-center w-full border border-solid"
              >
                <div className="items-start gap-6 max-md:gap-4 px-5 max-md:px-4 py-6 max-md:py-4 grow flex flex-wrap max-md:flex-col min-w-0 overflow-hidden">
                  {/* Image */}
                  <div className="w-24 max-md:w-full max-md:flex max-md:justify-center shrink-0 items-start flex relative">
                    {(() => {
                      const itemTypeCode = field.itemTypeCode;

                      if (field.salesPageURL) {
                        return (
                          <img
                            src={field.salesPageURL}
                            alt={field.itemName}
                            className="w-24 h-24 object-cover rounded border border-gray-100"
                          />
                        );
                      }
                      return (
                        <div className="w-24 h-24 flex items-center justify-center bg-gray-100 rounded">
                          <ItemThumbnail
                            salesPageURL={field.salesPageURL}
                            itemTypeCode={itemTypeCode}
                            displayItemName={field.itemName}
                          />
                        </div>
                      );
                    })()}
                  </div>

                  {/* Item No Field */}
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
                              {t('item.create:form.itemSetSection.itemNo.label')}
                              <HintTooltipAuto i18nKey="item.create:form.itemSetSection.itemNo.label" />
                            </span>
                          </Label>
                          <ComboboxWithResolvedValue
                            aria-invalid={!!fieldState.error}
                            name={`setItems.${index}.itemNo`}
                            placeholder={t('item.create:form.itemSetSection.itemNo.placeholder')}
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
                            emptyMessage={t('item.create:form.itemSetSection.itemNo.emptyMessage')}
                          />
                          {fieldState.error && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </>
                      )}
                    />
                  </div>

                  {/* Item Name Field */}
                  <div className="flex-1 max-md:w-full min-w-0 overflow-hidden">
                    <Controller
                      name={`setItems.${index}.itemName`}
                      control={control}
                      render={({ field: nameField }) => (
                        <>
                          <Label htmlFor={`setItems.${index}.itemName`} className="text-base">
                            <span className="inline-flex items-center gap-1">
                              {t('item.create:form.itemSetSection.itemName.label')}
                              <HintTooltipAuto i18nKey="item.create:form.itemSetSection.itemName.label" />
                            </span>
                          </Label>
                          <ComboboxWithResolvedValue
                            name={`setItems.${index}.itemName`}
                            placeholder={t('item.create:form.itemSetSection.itemName.placeholder')}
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
                              'item.create:form.itemSetSection.itemName.emptyMessage',
                            )}
                          />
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
                            {t('item.create:form.itemSetSection.quantity.label')}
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
                            placeholder={t('item.create:form.itemSetSection.quantity.placeholder')}
                          />
                          {fieldState.error && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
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
                    className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
                    onClick={() => handleRemoveItem(index)}
                    aria-label="Delete"
                  >
                    <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
                      {t('item.create:form.itemSetSection.deleteButton')}
                    </span>
                  </button>
                </div>
              </div>
            ))}
            {/* No items message */}
            {fields.length === 0 && (
              <p className="mt-1 text-sm text-red-500">
                {t('item.create:form.itemSetSection.validation.minItems')}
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
                  {t('item.create:form.itemSetSection.addButton')}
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
