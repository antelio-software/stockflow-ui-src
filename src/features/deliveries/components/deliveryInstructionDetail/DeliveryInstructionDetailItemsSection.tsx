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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from '@acme/design-system';
import { t } from 'i18next';
import { type FC, useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useFieldArray, useWatch } from 'react-hook-form';

import { DeliveryInstructionDetailSectionId } from '.';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import {
  calculateOrderUpdateAmounts,
  toSafeNumber,
} from '../../../orders/components/orderUpdate/OrderUpdateItemsSection';
import type { UpdateOrderItemFormType } from '../../../orders/form/order-update-form';
import type { DeliveryInstructionDetailSectionProps } from './types';

const DeliveryInstructionDetailItemsSection: FC<
  DeliveryInstructionDetailSectionProps & {
    cntPurchased?: number;
    cntSubscription?: number;
    onDeleteOrderWhenEmpty?: () => void;
    isDeletingOrder?: boolean;
  }
> = ({
  control,
  setValue,
  cntPurchased = 0,
  cntSubscription = 0,
  onDeleteOrderWhenEmpty,
  isDeletingOrder,
  isReadOnly,
}) => {
  const readOnly = Boolean(isReadOnly);
  const { paymentMethods } = usePaymentMethods();
  const { fields, append, update, remove } = useFieldArray({
    control,
    name: 'updateOrderItems',
  });
  const [deleteItemConfirmDialog, setDeleteItemConfirmDialog] = useState<{
    open: boolean;
    index: number | null;
  }>({ open: false, index: null });

  const {
    itemNoList,
    displayList,
    isLoading: isLoadingItems,
    isFetching: isFetchingItems,
    isSearching,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
  } = useItemSearch();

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

  const watchedupdateOrderItems = useWatch({
    control,
    name: 'updateOrderItems',
  }) as UpdateOrderItemFormType[] | undefined;
  const updateOrderItems = watchedupdateOrderItems ?? [];
  const amtDiscount = useWatch({ control, name: 'amtDiscount' }) as number | undefined;
  const amtShippingCharge = useWatch({ control, name: 'amtShippingCharge' }) as number | undefined;
  const amtCodCharge = useWatch({ control, name: 'amtCodCharge' }) as number | undefined;
  const amtWrappingCharge = useWatch({ control, name: 'amtWrappingCharge' }) as number | undefined;
  const amtSundryCharge = useWatch({ control, name: 'amtSundryCharge' }) as number | undefined;
  const taxCost = useWatch({ control, name: 'taxCost' }) as number | '' | undefined;
  const prevCalcKeyRef = useRef<string>('');

  useEffect(() => {
    if (!setValue) return;
    updateOrderItems.forEach((item, index) => {
      if (!item?.parentCustOrderNo) return;
      if (toSafeNumber(item.unitPrice) !== 0) {
        setValue(`updateOrderItems.${index}.unitPrice`, 0, { shouldDirty: false });
      }
    });
  }, [setValue, updateOrderItems]);

  useEffect(() => {
    if (!setValue) return;

    const { purchaseTotal, totalAmount, paymentTotal } = calculateOrderUpdateAmounts({
      updateOrderItems,
      amtPointUsing: 0,
      amtCouponUsing: 0,
      amtDiscount,
      taxCost,
      amtShippingCharge,
      amtCodCharge,
      amtWrappingCharge,
      amtSundryCharge,
    });

    const calcKey = `${purchaseTotal}_${totalAmount}_${paymentTotal}`;
    if (calcKey === prevCalcKeyRef.current) return;
    prevCalcKeyRef.current = calcKey;

    setValue('amtPurchaseTotal', purchaseTotal, { shouldDirty: false });
    setValue('amtTotal', totalAmount, { shouldDirty: false });
    setValue('amtPaymentTotal', paymentTotal, { shouldDirty: false });
  }, [
    amtCodCharge,
    amtDiscount,
    amtShippingCharge,
    amtSundryCharge,
    amtWrappingCharge,
    taxCost,
    setValue,
    updateOrderItems,
  ]);

  const handleItemSelectByNo = (index: number, itemNo: string) => {
    if (readOnly) return;
    const current = updateOrderItems[index];
    if (!current) return;
    if (!itemNo) {
      update(index, { ...current, itemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === itemNo);
    if (selectedFromList) {
      update(index, {
        ...current,
        itemNo,
        itemName: selectedFromList.name ?? current.itemName ?? '',
      });
    }
  };

  const handleItemSelectByName = (index: number, code: string) => {
    if (readOnly) return;
    const current = updateOrderItems[index];
    if (!current) return;
    if (!code) {
      update(index, { ...current, itemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === code);
    if (selectedFromList) {
      update(index, {
        ...current,
        itemNo: selectedFromList.code,
        itemName: selectedFromList.name ?? '',
      });
      return;
    }
  };

  const hasItemsError = !!control._formState.errors.updateOrderItems;

  const handleDeleteItemConfirm = () => {
    if (deleteItemConfirmDialog.index !== null) {
      const isLastItem = fields.length === 1;
      if (isLastItem && onDeleteOrderWhenEmpty) {
        onDeleteOrderWhenEmpty();
      } else {
        remove(deleteItemConfirmDialog.index);
      }
    }
    setDeleteItemConfirmDialog({ open: false, index: null });
  };

  return (
    <>
      <AccordionItem value={DeliveryInstructionDetailSectionId.ITEMS}>
        <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
          <div>
            {t('delivery.detail:itemsSection.title')}
            <span className="text-red-500 ml-4 text-sm font-normal">
              {hasItemsError && t('delivery.detail:itemsSection.error')}
            </span>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          {isLoadingItems || isFetchingItems ? (
            <div className="py-6">
              <Loading />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded">
                {fields.map((field, index) => {
                  const currentItem = updateOrderItems[index];
                  const isExistingItem = currentItem?.isNew === false;
                  const isSetComponent = Boolean(currentItem?.parentCustOrderNo);
                  const selectedFromList = itemNoList.find(
                    (item) => item.code === currentItem?.itemNo,
                  );
                  const displayItemName =
                    currentItem?.itemName ?? selectedFromList?.name ?? selectedFromList?.code ?? '';

                  return (
                    <div
                      key={field.id}
                      className="flex mt-2 rounded bg-white border border-solid border-gray-200 max-md:flex-col"
                    >
                      <AccordionItem className="flex-1" value={`order-item-${index}`}>
                        <AccordionTrigger
                          size="lg"
                          iconPosition="end"
                          className="px-4 font-semibold"
                        >
                          <p className="text-base">
                            {t('delivery.detail:itemsSection.item')} {index + 1}
                            {isSetComponent ? (
                              <Badge variant="default" className="ml-2">
                                {t('delivery.detail:itemsSection.setComponentBadge')}
                              </Badge>
                            ) : null}
                            <Badge variant="recommended" className="ml-4 max-md:mt-1">
                              {currentItem?.siteAllocateState ?? ''}
                            </Badge>
                          </p>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4 p-4">
                            <div className="flex items-start gap-6 max-md:flex-col max-md:gap-4">
                              <div className="grid min-w-0 flex-1 grid-cols-1 gap-4">
                                <div className="flex items-start gap-3 max-md:flex-col">
                                  <div className="md:w-40 md:shrink-0">
                                    <Label className="text-base w-full md:pt-2">
                                      {t('delivery.detail:itemsSection.itemNo.label')}
                                    </Label>
                                  </div>
                                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
                                    <Controller
                                      name={`updateOrderItems.${index}.itemNo`}
                                      control={control}
                                      render={({ field: itemField, fieldState }) => (
                                        <div>
                                          {readOnly || isExistingItem ? (
                                            <Input
                                              aria-invalid={!!fieldState.error}
                                              id={`updateOrderItems.${index}.ecItemNo`}
                                              disabled
                                              value={itemField.value ?? ''}
                                            />
                                          ) : (
                                            <ComboboxWithResolvedValue
                                              aria-invalid={!!fieldState.error}
                                              name={`updateOrderItems.${index}.ecItemNo`}
                                              placeholder={t(
                                                'delivery.detail:itemsSection.itemNo.placeholder',
                                              )}
                                              disabled={false}
                                              value={itemField.value ?? ''}
                                              onValueChange={(value) => {
                                                itemField.onChange(value);
                                                handleItemSelectByNo(index, value);
                                              }}
                                              options={itemNoOptions}
                                              onSearchChange={handleItemNoSearchChange}
                                              isLoading={isSearching}
                                              className="w-full"
                                            />
                                          )}
                                          {fieldState.error?.message && (
                                            <p className="mt-1 text-sm text-red-500">
                                              {fieldState.error.message}
                                            </p>
                                          )}
                                        </div>
                                      )}
                                    />
                                    <Controller
                                      name={`updateOrderItems.${index}.gtinCode`}
                                      control={control}
                                      render={({ field: gtinCode }) => (
                                        <Input
                                          disabled
                                          id={`updateOrderItems.${index}.gtinCode`}
                                          placeholder={t(
                                            'delivery.detail:itemsSection.gtinCode.placeholder',
                                          )}
                                          value={gtinCode.value ?? ''}
                                        />
                                      )}
                                    />
                                  </div>
                                </div>
                                <div className="flex items-start gap-3 max-md:flex-col">
                                  <div className="md:w-40 md:shrink-0">
                                    <Label
                                      htmlFor={`updateOrderItems.${index}.itemName`}
                                      className="text-base w-full md:pt-2"
                                    >
                                      {t('delivery.detail:itemsSection.itemName.label')}
                                    </Label>
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <Controller
                                      name={`updateOrderItems.${index}.itemName`}
                                      control={control}
                                      render={({ field: nameField, fieldState }) => (
                                        <div>
                                          {readOnly || isExistingItem ? (
                                            <Input
                                              aria-invalid={!!fieldState.error}
                                              id={`updateOrderItems.${index}.itemName`}
                                              disabled
                                              value={nameField.value ?? ''}
                                            />
                                          ) : (
                                            <ComboboxWithResolvedValue
                                              aria-invalid={!!fieldState.error}
                                              name={`updateOrderItems.${index}.itemName`}
                                              placeholder={t(
                                                'delivery.detail:itemsSection.itemName.placeholder',
                                              )}
                                              disabled={false}
                                              value={updateOrderItems[index]?.itemNo ?? ''}
                                              fallbackLabel={
                                                updateOrderItems[index]?.itemName ?? ''
                                              }
                                              onValueChange={(code) => {
                                                handleItemSelectByName(index, code);
                                              }}
                                              options={itemNameOptions}
                                              onSearchChange={handleItemNameSearchChange}
                                              isLoading={isSearching}
                                              className="w-full"
                                            />
                                          )}
                                          {fieldState.error?.message && (
                                            <p className="mt-1 text-sm text-red-500">
                                              {fieldState.error.message}
                                            </p>
                                          )}
                                        </div>
                                      )}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="ml-auto w-24 shrink-0 max-md:ml-0">
                                <ItemThumbnail
                                  salesPageURL={updateOrderItems[index]?.salesPageURL ?? undefined}
                                  itemTypeCode={undefined}
                                  displayItemName={displayItemName}
                                />
                              </div>
                            </div>
                            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4">
                              <div className="md:col-span-1">
                                <Controller
                                  name={`updateOrderItems.${index}.unitPrice`}
                                  control={control}
                                  render={({ field: unitPriceField, fieldState }) => (
                                    <>
                                      <Label
                                        htmlFor={`updateOrderItems.${index}.unitPrice`}
                                        className="text-base"
                                      >
                                        <span className="inline-flex items-center gap-1">
                                          {t('delivery.detail:itemsSection.unitPrice.label')}
                                          <HintTooltipAuto i18nKey="delivery.detail:itemsSection.unitPrice.label" />
                                        </span>
                                      </Label>
                                      <Input
                                        aria-invalid={!!fieldState.error}
                                        startAdornment={'\u00A5'}
                                        startAdornmentVariant="addon"
                                        id={`updateOrderItems.${index}.unitPrice`}
                                        type="number"
                                        min={0}
                                        placeholder={t(
                                          'delivery.detail:itemsSection.unitPrice.placeholder',
                                        )}
                                        disabled={readOnly || isExistingItem || isSetComponent}
                                        value={
                                          isSetComponent
                                            ? '0'
                                            : unitPriceField.value?.toString() || ''
                                        }
                                        onChange={(e) => {
                                          const value = e.target.value;
                                          unitPriceField.onChange(
                                            value === '' ? '' : Number(value),
                                          );
                                        }}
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
                              <div className="md:col-start-2">
                                <Controller
                                  name={`updateOrderItems.${index}.qtyOrder`}
                                  control={control}
                                  render={({ field: qtyField, fieldState }) => (
                                    <div>
                                      <Label
                                        htmlFor={`updateOrderItems.${index}.qtyOrder`}
                                        className="text-base flex items-center gap-1"
                                      >
                                        {t('delivery.detail:itemsSection.qtyOrder.label')}
                                        <HintTooltip
                                          description={t('hint-tooltip:qtyOrder.description')}
                                          linkTarget="_blank"
                                        />
                                      </Label>
                                      <Input
                                        aria-invalid={!!fieldState.error}
                                        id={`updateOrderItems.${index}.qtyOrder`}
                                        type="number"
                                        min={0}
                                        placeholder={t(
                                          'delivery.detail:itemsSection.qtyOrder.placeholder',
                                        )}
                                        disabled={readOnly || isSetComponent}
                                        value={qtyField.value?.toString() ?? ''}
                                        onChange={(event) => {
                                          const value = event.target.value;
                                          qtyField.onChange(value === '' ? '' : Number(value));
                                        }}
                                      />
                                      {fieldState.error?.message && (
                                        <p className="mt-1 text-sm text-red-500">
                                          {fieldState.error.message}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                />
                              </div>
                              <div className="md:col-span-1">
                                <Label
                                  htmlFor={`updateOrderItems.${index}.qtySiteAllocate`}
                                  className="text-base"
                                >
                                  <span className="inline-flex items-center gap-1">
                                    {t('delivery.detail:itemsSection.qtySiteAllocate.label')}
                                    <HintTooltipAuto i18nKey="delivery.detail:itemsSection.qtySiteAllocate.label" />
                                  </span>
                                </Label>
                                <Input
                                  id={`updateOrderItems.${index}.qtySiteAllocate`}
                                  type="number"
                                  disabled
                                  value={currentItem?.qtySiteAllocate || 0}
                                />
                              </div>
                              <div className="md:col-span-1">
                                <Label
                                  htmlFor={`updateOrderItems.${index}.subTotal`}
                                  className="text-base"
                                >
                                  <span className="inline-flex items-center gap-1">
                                    {t('delivery.detail:itemsSection.subTotal.label')}
                                    <HintTooltipAuto i18nKey="delivery.detail:itemsSection.subTotal.label" />
                                  </span>
                                </Label>
                                {isSetComponent ? (
                                  <div className="h-10 px-3 rounded-md border border-gray-200 bg-gray-50 text-gray-700 flex items-center justify-center text-sm font-medium">
                                    {t('delivery.detail:itemsSection.setComponentLabel')}
                                  </div>
                                ) : (
                                  <Input
                                    type="number"
                                    disabled
                                    value={
                                      (currentItem?.qtyOrder || 0) * (currentItem?.unitPrice || 0)
                                    }
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                      <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
                        <button
                          type="button"
                          disabled={readOnly || isSetComponent}
                          className="flex w-8 shrink-0 items-center justify-center self-stretch border-l border-gray-200 cursor-pointer hover:bg-red-50 bg-transparent max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                          onClick={() =>
                            !readOnly &&
                            !isSetComponent &&
                            setDeleteItemConfirmDialog({ open: true, index })
                          }
                          aria-label={t('delivery.detail:itemsSection.deleteButton')}
                        >
                          <span className="text-red-500 text-sm max-md:text-sm max-md:font-medium md:[text-orientation:upright] md:[writing-mode:vertical-rl]">
                            {t('delivery.detail:itemsSection.deleteButton')}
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
                  disabled={readOnly}
                  onClick={() =>
                    !readOnly &&
                    append({
                      ecIdNo: '',
                      custOrderNo: '',
                      qtyOrder: 1,
                      originalQtyOrder: 0,
                      isNew: true,
                      siteAllocateState: '',
                      itemNo: '',
                      gtinCode: '',
                      itemName: '',
                      unitPrice: 0,
                      qtySiteAllocate: 0,
                      salesPageURL: null,
                    })
                  }
                >
                  <AddIcon />
                  {t('delivery.detail:itemsSection.addItem')}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-md:gap-4">
                <div className="col-span-1">
                  <Controller
                    name="amtPurchaseTotal"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="amtPurchaseTotal" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('delivery.detail:itemsSection.amtPurchaseTotal.label')}
                            <HintTooltipAuto
                              i18nKey="delivery.detail:itemsSection.amtPurchaseTotal.label"
                              fallbackHintKey="amtPurchaseTotal"
                            />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="amtPurchaseTotal"
                          type="number"
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          disabled
                          value={field.value?.toString() ?? ''}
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
                    name="amtDiscount"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="amtDiscount" className="text-base">
                          {t('delivery.detail:itemsSection.amtDiscount.label')}
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtDiscount"
                          type="number"
                          min={0}
                          disabled={readOnly}
                          placeholder={t('delivery.detail:itemsSection.amtDiscount.placeholder')}
                          value={field.value?.toString() ?? ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                        />
                        {fieldState.error?.message && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </div>
                    )}
                  />
                </div>
                <div className="col-span-1" aria-hidden="true" />
                <div className="col-span-1" aria-hidden="true" />
                <div className="md:col-span-1 md:col-start-3">
                  <Controller
                    name="taxCost"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Label htmlFor="taxCost" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('delivery.detail:itemsSection.taxCost.label')}
                            <HintTooltipAuto
                              i18nKey="delivery.detail:itemsSection.taxCost.label"
                              fallbackHintKey="taxCost"
                            />
                          </span>
                        </Label>
                        <Input
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="taxCost"
                          type="number"
                          min={0}
                          placeholder={t('delivery.detail:itemsSection.taxCost.placeholder')}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          disabled={isReadOnly}
                        />
                      </>
                    )}
                  />
                </div>
                <div className="col-span-1">
                  <Controller
                    name="amtTotal"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Label htmlFor="amtTotal" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('delivery.detail:itemsSection.amtTotal.label')}
                            <HintTooltipAuto
                              i18nKey="delivery.detail:itemsSection.amtTotal.label"
                              fallbackHintKey="amtTotal"
                            />
                          </span>
                        </Label>
                        <Input
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtTotal"
                          type="number"
                          value={field.value?.toString() || ''}
                          disabled
                        />
                      </>
                    )}
                  />
                </div>
                <div className="md:col-span-4">
                  <Separator className="my-2" />
                </div>
                <div className="col-span-1">
                  <Controller
                    name="amtShippingCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label
                          htmlFor="amtShippingCharge"
                          className="text-base flex items-center gap-1"
                        >
                          {t('delivery.detail:itemsSection.amtShippingCharge.label')}
                          <HintTooltip
                            description={t('hint-tooltip:amtShippingCharge.description')}
                            linkTarget="_blank"
                          />
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtShippingCharge"
                          type="number"
                          min={0}
                          disabled={readOnly}
                          placeholder={t(
                            'delivery.detail:itemsSection.amtShippingCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="col-span-1">
                  <Controller
                    name="amtCodCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label
                          htmlFor="amtCodCharge"
                          className="text-base flex items-center gap-1"
                        >
                          {t('delivery.detail:itemsSection.amtCodCharge.label')}
                          <HintTooltip
                            description={t('hint-tooltip:amtCodCharge.description')}
                            linkTarget="_blank"
                          />
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtCodCharge"
                          type="number"
                          min={0}
                          disabled={readOnly}
                          placeholder={t(
                            'delivery.detail:itemsSection.amtCodCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="col-span-1">
                  <Controller
                    name="amtWrappingCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label htmlFor="amtWrappingCharge" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('delivery.detail:itemsSection.amtWrappingCharge.label')}
                            <HintTooltipAuto
                              i18nKey="delivery.detail:itemsSection.amtWrappingCharge.label"
                              fallbackHintKey="amtWrappingCharge"
                            />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtWrappingCharge"
                          type="number"
                          min={0}
                          disabled={readOnly}
                          placeholder={t(
                            'delivery.detail:itemsSection.amtWrappingCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="col-span-1">
                  <Controller
                    name="amtSundryCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label htmlFor="amtSundryCharge" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('delivery.detail:itemsSection.amtSundryCharge.label')}
                            <HintTooltipAuto
                              i18nKey="delivery.detail:itemsSection.amtSundryCharge.label"
                              fallbackHintKey="amtSundryCharge"
                            />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtSundryCharge"
                          type="number"
                          min={0}
                          disabled={readOnly}
                          placeholder={t(
                            'delivery.detail:itemsSection.amtSundryCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="md:col-span-4">
                  <Separator className="my-2" />
                </div>
                <div className="md:col-span-1 md:col-start-4">
                  <Controller
                    name="amtPaymentTotal"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label htmlFor="amtPaymentTotal" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('delivery.detail:itemsSection.amtPaymentTotal.label')}
                            <HintTooltipAuto
                              i18nKey="delivery.detail:itemsSection.amtPaymentTotal.label"
                              fallbackHintKey="amtPaymentTotal"
                            />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          disabled
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtPaymentTotal"
                          type="number"
                          value={field.value?.toString() || ''}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="md:col-start-1 md:col-end-5">
                  <Separator className="my-2" />
                </div>
                <div className="md:col-start-1 md:col-end-3">
                  <Controller
                    name="paymentMethodCode"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label
                          htmlFor="paymentMethodCode"
                          className="text-base flex items-center gap-1"
                        >
                          <Badge size="sm" className="mr-1.5">
                            {t('common:required')}
                          </Badge>
                          {t('delivery.detail:itemsSection.paymentMethodCode.label')}
                          <HintTooltip
                            description={t('hint-tooltip:paymentMethodCode.description')}
                            linkTarget="_blank"
                          />
                        </Label>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={readOnly}
                        >
                          <SelectTrigger
                            aria-invalid={!!fieldState.error}
                            id="paymentMethodCode"
                            className="bg-white w-full"
                          >
                            <SelectValue
                              placeholder={t(
                                'delivery.detail:itemsSection.paymentMethodCode.placeholder',
                              )}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {paymentMethods.map((paymentMethod) => (
                              <SelectItem key={paymentMethod.code} value={paymentMethod.code}>
                                {paymentMethod.name}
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
                <div className="col-span-1">
                  <Label htmlFor="cntPurchased" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.detail:itemsSection.cntPurchased.label')}
                      <HintTooltipAuto i18nKey="delivery.detail:itemsSection.cntPurchased.label" />
                    </span>
                  </Label>
                  <div className="relative group">
                    <Input
                      disabled
                      id="cntPurchased"
                      type="number"
                      value={cntPurchased}
                      className="pl-12"
                    />
                  </div>
                </div>
                <div className="col-span-1">
                  <Label htmlFor="cntSubscription" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('delivery.detail:itemsSection.cntSubscription.label')}
                      <HintTooltipAuto i18nKey="delivery.detail:itemsSection.cntSubscription.label" />
                    </span>
                  </Label>
                  <Input
                    id="cntSubscription"
                    type="number"
                    value={cntSubscription}
                    className="pl-12"
                    disabled
                  />
                </div>
                <div className="md:col-start-1 md:col-end-5">
                  <Separator className="my-1" />
                </div>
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
        isLoading={isDeletingOrder}
        loadingText={t('common:deleting')}
        variant="danger"
      />
    </>
  );
};

export default DeliveryInstructionDetailItemsSection;
