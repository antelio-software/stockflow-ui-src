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
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import { Controller, useFieldArray, useWatch } from 'react-hook-form';
import type { FieldErrors } from 'react-hook-form';

import type { DeliveryCreateSectionId } from '.';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { FormFieldError } from '../../../../shared/parts/FormFieldError';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { itemApi } from '../../../items/api';
import type {
  CreateDeliveryFormType,
  CreateDeliveryItemFormType,
} from '../../form/create-delivery-form';
import { createEmptyDeliveryItem } from '../../form/create-delivery-form';
import type { SectionProps } from './types';

interface Props extends SectionProps {
  sectionId: DeliveryCreateSectionId;
  errors: FieldErrors<CreateDeliveryFormType>;
}

const DeliveryCreateItemsSection: FC<Props> = ({ control, sectionId, errors }) => {
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'ecOrderItems',
  });
  const [deleteItemConfirmDialog, setDeleteItemConfirmDialog] = useState<{
    open: boolean;
    index: number | null;
  }>({ open: false, index: null });

  const handleDeleteItemConfirm = () => {
    if (deleteItemConfirmDialog.index !== null) {
      if (fields.length === 1) {
        update(deleteItemConfirmDialog.index, createEmptyDeliveryItem());
      } else {
        remove(deleteItemConfirmDialog.index);
      }
    }
    setDeleteItemConfirmDialog({ open: false, index: null });
  };

  const {
    itemNoList,
    displayList,
    isLoading: isLoadingItems,
    isFetching: isFetchingItems,
    isSearching,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
  } = useItemSearch();

  const watchedItems = useWatch({
    control,
    name: 'ecOrderItems',
  }) as CreateDeliveryItemFormType[] | undefined;
  const deliveryItems = watchedItems ?? [];
  const [itemDetailMap, setItemDetailMap] = useState<
    Record<
      string,
      {
        gtinCode?: string;
        salesPageURL?: string | null;
        itemTypeCode?: string | null;
      }
    >
  >({});

  const itemNoOptions = useMemo(
    () =>
      displayList
        .filter((item) => !!item.code)
        .map((item) => ({
          value: item.code,
          label: item.code,
        })),
    [displayList],
  );

  const itemNameOptions = useMemo(
    () =>
      displayList
        .filter((item) => !!item.code && !!item.name)
        .map((item) => ({
          value: item.code,
          label: item.name ?? '',
        })),
    [displayList],
  );

  const ensureItemDetail = useCallback(
    async (itemNo: string) => {
      if (!itemNo || itemNo in itemDetailMap) return;
      try {
        const detail = await itemApi.getItem(itemNo);
        setItemDetailMap((prev) => ({
          ...prev,
          [itemNo]: {
            gtinCode: detail.gtinCode ?? '',
            salesPageURL: detail.salesPageURL ?? null,
            itemTypeCode: detail.itemTypeCode ?? null,
          },
        }));
      } catch {
        setItemDetailMap((prev) => ({
          ...prev,
          [itemNo]: {
            gtinCode: '',
            salesPageURL: null,
            itemTypeCode: null,
          },
        }));
      }
    },
    [itemDetailMap],
  );

  useEffect(() => {
    for (const item of deliveryItems) {
      if (item?.ecItemNo) {
        void ensureItemDetail(item.ecItemNo);
      }
    }
  }, [deliveryItems, ensureItemDetail]);

  const handleItemSelectByNo = async (index: number, itemNo: string) => {
    const current = deliveryItems[index];
    if (!current) return;
    if (!itemNo) {
      update(index, { ...current, ecItemNo: '', itemName: '' });
      return;
    }
    const isDuplicate = deliveryItems.some(
      (item, itemIndex) => itemIndex !== index && item?.ecItemNo === itemNo,
    );
    if (isDuplicate) {
      update(index, { ...current, ecItemNo: '', itemName: '' });
      toast.error(t('delivery.create:validation.item.ecItemNo.duplicate'));
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === itemNo);
    if (!selectedFromList) return;
    try {
      const detail = await itemApi.getItem(itemNo);
      update(index, {
        ...current,
        ecItemNo: itemNo,
        itemName: selectedFromList.name ?? '',
        unitPrice:
          detail.unitRetailPrice !== undefined && detail.unitRetailPrice !== null
            ? String(detail.unitRetailPrice)
            : (current.unitPrice ?? ''),
      });
      setItemDetailMap((prev) => ({
        ...prev,
        [itemNo]: {
          gtinCode: detail.gtinCode ?? '',
          salesPageURL: detail.salesPageURL ?? null,
          itemTypeCode: detail.itemTypeCode ?? null,
        },
      }));
    } catch {
      update(index, {
        ...current,
        ecItemNo: itemNo,
        itemName: selectedFromList.name ?? '',
      });
      void ensureItemDetail(itemNo);
    }
  };

  const handleItemSelectByName = (index: number, code: string) => {
    const current = deliveryItems[index];
    if (!current) return;
    if (!code) {
      update(index, { ...current, ecItemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === code);
    if (selectedFromList) {
      void handleItemSelectByNo(index, selectedFromList.code);
      return;
    }
  };

  const hasItemsError = !!errors.ecOrderItems;

  return (
    <>
      <AccordionItem value={sectionId}>
        <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
          <div>
            {t('delivery.create:sections.items.title')}
            <span className="text-red-500 ml-4 text-sm font-normal">
              {hasItemsError ? t('delivery.create:sections.items.error') : null}
            </span>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          {isLoadingItems || isFetchingItems ? (
            <div className="py-6">
              <Loading />
            </div>
          ) : (
            <div className="space-y-4 pt-4">
              <div className="bg-gray-50 p-4 rounded">
                {fields.map((field, index) => {
                  const currentItem = deliveryItems[index];
                  const selectedFromList = itemNoList.find(
                    (item) => item.code === currentItem?.ecItemNo,
                  );
                  const displayItemName =
                    currentItem?.itemName ?? selectedFromList?.name ?? selectedFromList?.code ?? '';

                  return (
                    <div
                      key={field.id}
                      className="rounded bg-white flex flex-col md:flex-row md:items-center w-full border border-solid border-gray-200"
                    >
                      <AccordionItem className="flex-1" value={`delivery-item-${index}`}>
                        <AccordionTrigger
                          size="lg"
                          iconPosition="end"
                          className="px-4 font-semibold"
                        >
                          <p className="text-base">
                            {t('delivery.create:sections.items.itemLabel', { index: index + 1 })}
                          </p>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="p-4">
                            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                              <div className="grid min-w-0 gap-4">
                                <div className="grid min-w-0 grid-cols-1 items-start gap-2 md:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)] md:items-center">
                                  <Label className="text-base flex items-center justify-start text-left leading-tight md:min-h-10">
                                    {`${t('delivery.create:sections.items.itemCode.label')} / ${t(
                                      'delivery.create:sections.items.gtinCode.label',
                                    )}`}
                                  </Label>
                                  <div className="w-full min-w-0">
                                    <Controller
                                      name={`ecOrderItems.${index}.ecItemNo`}
                                      control={control}
                                      render={({ field: itemField, fieldState }) => (
                                        <div>
                                          <ComboboxWithResolvedValue
                                            aria-invalid={!!fieldState.error}
                                            name={`ecOrderItems.${index}.ecItemNo`}
                                            placeholder={t(
                                              'delivery.create:sections.items.itemCode.placeholder',
                                            )}
                                            value={itemField.value ?? ''}
                                            onValueChange={(value) => {
                                              itemField.onChange(value);
                                              void handleItemSelectByNo(index, value);
                                            }}
                                            options={itemNoOptions}
                                            onSearchChange={handleItemNoSearchChange}
                                            isLoading={isSearching}
                                            className="w-full"
                                          />
                                          <FormFieldError message={fieldState.error?.message} />
                                        </div>
                                      )}
                                    />
                                  </div>
                                  <div className="w-full min-w-0">
                                    <Input
                                      id={`ecOrderItems.${index}.gtinCode`}
                                      placeholder={t(
                                        'delivery.create:sections.items.gtinCode.placeholder',
                                      )}
                                      className="h-9"
                                      value={
                                        itemDetailMap[currentItem?.ecItemNo ?? '']?.gtinCode ?? ''
                                      }
                                      disabled
                                    />
                                  </div>
                                </div>
                                <div className="grid min-w-0 grid-cols-1 items-start gap-2 md:grid-cols-[10rem_minmax(0,1fr)] md:items-center">
                                  <Label className="text-base flex items-center justify-start text-left leading-tight md:min-h-10">
                                    {t('delivery.create:sections.items.itemName.label')}
                                  </Label>
                                  <div className="w-full min-w-0">
                                    <Controller
                                      name={`ecOrderItems.${index}.itemName`}
                                      control={control}
                                      render={({ field: _nameField, fieldState }) => (
                                        <div>
                                          <ComboboxWithResolvedValue
                                            aria-invalid={!!fieldState.error}
                                            name={`ecOrderItems.${index}.itemName`}
                                            placeholder={t(
                                              'delivery.create:sections.items.itemName.placeholder',
                                            )}
                                            value={deliveryItems[index]?.ecItemNo ?? ''}
                                            fallbackLabel={deliveryItems[index]?.itemName ?? ''}
                                            onValueChange={(code) => {
                                              handleItemSelectByName(index, code);
                                            }}
                                            options={itemNameOptions}
                                            onSearchChange={handleItemNameSearchChange}
                                            isLoading={isSearching}
                                            className="w-full"
                                          />
                                          <FormFieldError message={fieldState.error?.message} />
                                        </div>
                                      )}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="w-24 shrink-0 md:justify-self-end">
                                <ItemThumbnail
                                  salesPageURL={
                                    itemDetailMap[currentItem?.ecItemNo ?? '']?.salesPageURL ??
                                    undefined
                                  }
                                  itemTypeCode={
                                    itemDetailMap[currentItem?.ecItemNo ?? '']?.itemTypeCode ??
                                    undefined
                                  }
                                  displayItemName={displayItemName}
                                />
                              </div>
                            </div>
                            <div className="mt-4 grid w-full gap-4 md:grid-cols-4">
                              <div className="md:col-start-1">
                                <Controller
                                  name={`ecOrderItems.${index}.unitPrice`}
                                  control={control}
                                  render={({ field: priceField, fieldState }) => (
                                    <div>
                                      <Label
                                        htmlFor={`ecOrderItems.${index}.unitPrice`}
                                        className="text-base flex items-center gap-1"
                                      >
                                        {t('delivery.create:sections.items.unitPrice.label')}
                                        <HintTooltip
                                          description={t('hint-tooltip:unitPrice.description')}
                                          linkTarget="_blank"
                                        />
                                      </Label>
                                      <Input
                                        aria-invalid={!!fieldState.error}
                                        id={`ecOrderItems.${index}.unitPrice`}
                                        type="number"
                                        min={0}
                                        placeholder={t(
                                          'delivery.create:sections.items.unitPrice.placeholder',
                                        )}
                                        startAdornment={'\u00A5'}
                                        startAdornmentVariant="addon"
                                        value={priceField.value ?? ''}
                                        onChange={(event) =>
                                          priceField.onChange(event.target.value)
                                        }
                                        inputMode="numeric"
                                        className="pl-12"
                                      />
                                      <FormFieldError message={fieldState.error?.message} />
                                    </div>
                                  )}
                                />
                              </div>
                              <div className="md:col-start-2">
                                <Controller
                                  name={`ecOrderItems.${index}.qtyOrder`}
                                  control={control}
                                  render={({ field: qtyField, fieldState }) => (
                                    <div>
                                      <Label
                                        htmlFor={`ecOrderItems.${index}.qtyOrder`}
                                        className="text-base flex items-center gap-1"
                                      >
                                        <Badge size="sm" className="mr-1.5">
                                          {t('common:required')}
                                        </Badge>
                                        {t('delivery.create:sections.items.qty.label')}
                                        <HintTooltip
                                          description={t('hint-tooltip:qtyOrder.description')}
                                          linkTarget="_blank"
                                        />
                                      </Label>
                                      <Input
                                        aria-invalid={!!fieldState.error}
                                        id={`ecOrderItems.${index}.qtyOrder`}
                                        type="number"
                                        min={1}
                                        placeholder={t(
                                          'delivery.create:sections.items.qty.placeholder',
                                        )}
                                        value={qtyField.value ?? ''}
                                        onChange={(event) => qtyField.onChange(event.target.value)}
                                        inputMode="numeric"
                                      />
                                      <FormFieldError message={fieldState.error?.message} />
                                    </div>
                                  )}
                                />
                              </div>
                              <div className="md:col-span-1">
                                <div>
                                  <Label
                                    htmlFor={`ecOrderItems.${index}.qtySiteAllocate`}
                                    className="text-base flex items-center gap-1"
                                  >
                                    {t('delivery.create:sections.items.qtySiteAllocate.label')}
                                  </Label>
                                  <Input
                                    id={`ecOrderItems.${index}.qtySiteAllocate`}
                                    value="0"
                                    disabled
                                  />
                                </div>
                              </div>
                              <div className="md:col-span-1">
                                <div>
                                  <Label
                                    htmlFor={`ecOrderItems.${index}.subTotal`}
                                    className="text-base flex items-center gap-1"
                                  >
                                    {t('delivery.create:sections.items.subTotal.label')}
                                  </Label>
                                  <Input
                                    id={`ecOrderItems.${index}.subTotal`}
                                    value={`${
                                      (Number(currentItem?.unitPrice ?? 0) || 0) *
                                      (Number(currentItem?.qtyOrder ?? 0) || 0)
                                    }`}
                                    disabled
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                      <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
                        <button
                          type="button"
                          className="flex w-8 shrink-0 items-center justify-center self-stretch border-l border-gray-200 hover:bg-red-50 bg-transparent max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
                          onClick={() => setDeleteItemConfirmDialog({ open: true, index })}
                          aria-label={t('delivery.create:sections.items.remove')}
                        >
                          <span className="text-red-500 text-sm max-md:text-sm max-md:font-medium md:[text-orientation:upright] md:[writing-mode:vertical-rl]">
                            {t('delivery.create:sections.items.remove')}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4"
                  onClick={() => append(createEmptyDeliveryItem())}
                >
                  <AddIcon className="mr-2 h-4 w-4" />
                  {t('delivery.create:sections.items.addItem')}
                </Button>
              </div>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>

      <ConfirmDialog
        open={deleteItemConfirmDialog.open}
        onOpenChange={(open) => !open && setDeleteItemConfirmDialog({ open: false, index: null })}
        title={t('delivery.detail:itemsSection.deleteItemConfirmDialog.title')}
        message={t('delivery.detail:itemsSection.deleteItemConfirmDialog.message')}
        confirmText={t('delivery.detail:itemsSection.deleteItemConfirmDialog.confirmButton')}
        cancelText={t('delivery.detail:itemsSection.deleteItemConfirmDialog.cancelButton')}
        onConfirm={handleDeleteItemConfirm}
        variant="danger"
      />
    </>
  );
};

export default DeliveryCreateItemsSection;
