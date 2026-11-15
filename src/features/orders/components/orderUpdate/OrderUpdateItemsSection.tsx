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
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import { type FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Controller, type UseFormSetValue, useFieldArray, useWatch } from 'react-hook-form';

import { OrderUpdateSectionId } from '.';
import {
  ALLOCATION_STATUSES_QTY_READONLY,
  SITE_ALLOCATE_STATES,
} from '../../../../shared/constants/const';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { itemApi } from '../../../items/api';
import type { UpdateOrderFormType, UpdateOrderItemFormType } from '../../form/order-update-form';
import type { ItemDetailMap } from '../types';
import type { OrderUpdateSectionProps } from './types';

const isQtyOrderReadonly = (siteAllocateState?: string | null) =>
  !!siteAllocateState && ALLOCATION_STATUSES_QTY_READONLY.includes(siteAllocateState);

type NumericLike = number | string | '' | null | undefined;

export const toSafeNumber = (value: NumericLike) => {
  const n = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

export const calculateOrderUpdateAmounts = ({
  updateOrderItems,
  amtPointUsing,
  amtCouponUsing,
  amtDiscount,
  taxCost,
  amtShippingCharge,
  amtCodCharge,
  amtWrappingCharge,
  amtSundryCharge,
}: {
  updateOrderItems: UpdateOrderItemFormType[];
  amtPointUsing: NumericLike;
  amtCouponUsing: NumericLike;
  amtDiscount: NumericLike;
  taxCost: NumericLike;
  amtShippingCharge: NumericLike;
  amtCodCharge: NumericLike;
  amtWrappingCharge: NumericLike;
  amtSundryCharge: NumericLike;
}) => {
  const purchaseTotal = updateOrderItems.reduce((sum, item) => {
    if (item.parentCustOrderNo) {
      return sum;
    }
    const unitPrice = toSafeNumber(item.unitPrice);
    const qtyOrder = toSafeNumber(item.qtyOrder);
    return sum + unitPrice * qtyOrder;
  }, 0);

  const pointUsing = toSafeNumber(amtPointUsing);
  const couponUsing = toSafeNumber(amtCouponUsing);
  const discount = toSafeNumber(amtDiscount);
  const tax = toSafeNumber(taxCost);
  const shippingCharge = toSafeNumber(amtShippingCharge);
  const codCharge = toSafeNumber(amtCodCharge);
  const wrappingCharge = toSafeNumber(amtWrappingCharge);
  const sundryCharge = toSafeNumber(amtSundryCharge);

  const totalAmount = purchaseTotal + tax - discount - pointUsing - couponUsing;
  const paymentTotal = totalAmount + shippingCharge + codCharge + wrappingCharge + sundryCharge;

  return {
    purchaseTotal,
    tax,
    totalAmount,
    paymentTotal,
  };
};

const OrderUpdateItemsSection: FC<
  OrderUpdateSectionProps & {
    setValue: UseFormSetValue<UpdateOrderFormType>;
    cntPurchased: number;
    cntSubscription: number;
    hideCodCharge?: boolean;
    onItemDetailMapChange?: (map: ItemDetailMap) => void;
  }
> = ({
  control,
  setValue,
  cntPurchased,
  cntSubscription,
  hideCodCharge,
  isReadOnly,
  onItemDetailMapChange,
}) => {
  const readOnly = Boolean(isReadOnly);
  const { fields, append, update, remove } = useFieldArray({
    control,
    name: 'updateOrderItems',
  });
  const [deleteItemConfirmDialog, setDeleteItemConfirmDialog] = useState<{
    open: boolean;
    index: number | null;
  }>({ open: false, index: null });
  const { paymentMethods } = usePaymentMethods();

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
  const [itemDetailMap, setItemDetailMap] = useState<ItemDetailMap>({});
  const fetchedItemNosRef = useRef<Set<string>>(new Set());
  const prevCalcKeyRef = useRef<string>('');

  const amtPointUsing = useWatch({
    control,
    name: 'amtPointUsing',
  }) as number | '' | undefined;
  const amtCouponUsing = useWatch({
    control,
    name: 'amtCouponUsing',
  }) as number | '' | undefined;
  const amtDiscount = useWatch({
    control,
    name: 'amtDiscount',
  }) as number | '' | undefined;
  const taxCost = useWatch({
    control,
    name: 'taxCost',
  }) as number | '' | undefined;
  const amtShippingCharge = useWatch({
    control,
    name: 'amtShippingCharge',
  }) as number | '' | undefined;
  const amtCodCharge = useWatch({
    control,
    name: 'amtCodCharge',
  }) as number | '' | undefined;
  const amtWrappingCharge = useWatch({
    control,
    name: 'amtWrappingCharge',
  }) as number | '' | undefined;
  const amtSundryCharge = useWatch({
    control,
    name: 'amtSundryCharge',
  }) as number | '' | undefined;

  /** Check if an itemNo already exists in another row */
  const isDuplicateItem = (itemNo: string, currentIndex: number): boolean => {
    if (!itemNo) return false;
    return updateOrderItems.some((item, idx) => idx !== currentIndex && item.itemNo === itemNo);
  };

  const DUPLICATE_ITEM_MESSAGE = t('order.update:form.updateOrderItemsSection.duplicateItem');

  const onItemDetailMapChangeRef = useRef(onItemDetailMapChange);
  onItemDetailMapChangeRef.current = onItemDetailMapChange;

  const ensureItemDetail = useCallback(async (itemNo: string) => {
    if (!itemNo || fetchedItemNosRef.current.has(itemNo)) return;
    fetchedItemNosRef.current.add(itemNo);
    try {
      const detail = await itemApi.getItem(itemNo);
      setItemDetailMap((prev) => {
        const next = {
          ...prev,
          [itemNo]: {
            salesPageURL: detail.salesPageURL ?? null,
            itemTypeCode: detail.itemTypeCode ?? null,
            caseShippingFlag: detail.caseShippingFlag ?? false,
          },
        };
        onItemDetailMapChangeRef.current?.(next);
        return next;
      });
    } catch {
      setItemDetailMap((prev) => {
        const next = {
          ...prev,
          [itemNo]: {
            salesPageURL: null,
            itemTypeCode: null,
            caseShippingFlag: false,
          },
        };
        onItemDetailMapChangeRef.current?.(next);
        return next;
      });
    }
  }, []);

  useEffect(() => {
    for (const item of updateOrderItems) {
      if (item?.itemNo) {
        void ensureItemDetail(item.itemNo);
      }
    }
  }, [ensureItemDetail, updateOrderItems]);

  useEffect(() => {
    updateOrderItems.forEach((item, index) => {
      if (!item?.parentCustOrderNo) return;
      if (toSafeNumber(item.unitPrice) !== 0) {
        setValue(`updateOrderItems.${index}.unitPrice`, 0, { shouldDirty: false });
      }
    });
  }, [updateOrderItems, setValue]);

  const handleItemSelectByNo = (index: number, itemNo: string) => {
    const current = updateOrderItems[index];
    if (!current) return;
    if (!itemNo) {
      update(index, { ...current, itemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === itemNo);
    if (!selectedFromList) return;
    if (isDuplicateItem(itemNo, index)) {
      toast.error(DUPLICATE_ITEM_MESSAGE);
      update(index, { ...current, itemNo: '', itemName: '' });
      return;
    }
    update(index, {
      ...current,
      itemNo: itemNo,
      itemName: selectedFromList.name ?? current.itemName ?? '',
    });
    void ensureItemDetail(itemNo);
  };

  const handleItemSelectByName = (index: number, code: string) => {
    const current = updateOrderItems[index];
    if (!current) return;
    if (!code) {
      update(index, { ...current, itemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === code);
    if (selectedFromList) {
      if (isDuplicateItem(selectedFromList.code, index)) {
        toast.error(DUPLICATE_ITEM_MESSAGE);
        update(index, { ...current, itemNo: '', itemName: '' });
        return;
      }
      update(index, {
        ...current,
        itemNo: selectedFromList.code,
        itemName: selectedFromList.name ?? '',
      });
      void ensureItemDetail(selectedFromList.code);
      return;
    }
  };

  const hasItemsError = !!control._formState.errors.updateOrderItems;

  const handleDeleteItemConfirm = () => {
    if (deleteItemConfirmDialog.index !== null) {
      remove(deleteItemConfirmDialog.index);
    }
    setDeleteItemConfirmDialog({ open: false, index: null });
  };

  useEffect(() => {
    const { purchaseTotal, tax, totalAmount, paymentTotal } = calculateOrderUpdateAmounts({
      updateOrderItems,
      amtPointUsing,
      amtCouponUsing,
      amtDiscount,
      taxCost,
      amtShippingCharge,
      amtCodCharge,
      amtWrappingCharge,
      amtSundryCharge,
    });

    const calcKey = `${purchaseTotal}_${tax}_${totalAmount}_${paymentTotal}`;
    if (calcKey === prevCalcKeyRef.current) return;
    prevCalcKeyRef.current = calcKey;

    setValue('amtPurchaseTotal', purchaseTotal);
    setValue('amtTotal', totalAmount);
    setValue('amtPaymentTotal', paymentTotal);
  }, [
    amtCouponUsing,
    amtCodCharge,
    amtDiscount,
    amtPointUsing,
    amtShippingCharge,
    amtSundryCharge,
    amtWrappingCharge,
    taxCost,
    setValue,
    updateOrderItems,
  ]);

  return (
    <>
      <AccordionItem value={OrderUpdateSectionId.ORDER_ITEMS}>
        <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
          <div>
            {t('order.update:form.updateOrderItemsSection.title')}
            <span className="text-red-500 ml-4 text-sm font-normal">
              {hasItemsError && t('order.update:form.updateOrderItemsSection.error')}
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
                  const isItemNotFound =
                    currentItem?.siteAllocateState === SITE_ALLOCATE_STATES.ITEM_NOT_FOUND;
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
                            {t('order.update:form.updateOrderItemsSection.item')} {index + 1}
                            {isSetComponent ? (
                              <Badge variant="default" className="ml-2">
                                {t('order.update:form.updateOrderItemsSection.setComponentBadge')}
                              </Badge>
                            ) : null}
                            {currentItem?.siteAllocateState ? (
                              <Badge variant="recommended" className="ml-4">
                                {currentItem.siteAllocateState}
                              </Badge>
                            ) : null}
                          </p>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4 p-4">
                            <div className="flex items-start gap-6 max-md:flex-col max-md:gap-4">
                              <div className="grid min-w-0 flex-1 grid-cols-1 gap-4">
                                <div className="flex items-start gap-3 max-md:flex-col">
                                  <div className="md:w-40 md:shrink-0">
                                    <Label className="text-base w-full md:pt-2">
                                      {t(
                                        'order.update:form.updateOrderItemsSection.itemCodeAndGtinLabel',
                                      )}
                                    </Label>
                                  </div>
                                  <div className="grid w-full min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
                                    <Controller
                                      name={`updateOrderItems.${index}.itemNo`}
                                      control={control}
                                      render={({ field: itemField, fieldState }) => (
                                        <div className="w-full">
                                          {isItemNotFound ? (
                                            <Input
                                              aria-invalid={!!fieldState.error}
                                              id={`updateOrderItems.${index}.ecItemNo`}
                                              placeholder={t(
                                                'order.update:form.updateOrderItemsSection.itemNo.placeholder',
                                              )}
                                              disabled
                                              value={itemField.value ?? ''}
                                            />
                                          ) : (
                                            <ComboboxWithResolvedValue
                                              aria-invalid={!!fieldState.error}
                                              name={`updateOrderItems.${index}.ecItemNo`}
                                              placeholder={t(
                                                'order.update:form.updateOrderItemsSection.itemNo.placeholder',
                                              )}
                                              disabled={readOnly || isExistingItem}
                                              value={itemField.value ?? ''}
                                              onValueChange={(value) => {
                                                itemField.onChange(value);
                                                handleItemSelectByNo(index, value);
                                              }}
                                              options={itemNoOptions}
                                              onSearchChange={handleItemNoSearchChange}
                                              isLoading={isSearching}
                                              className="w-full max-md:!w-full"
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
                                            'order.update:form.updateOrderItemsSection.gtinCode.placeholder',
                                          )}
                                          value={gtinCode.value ?? ''}
                                          className="w-full"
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
                                      {t(
                                        'order.update:form.updateOrderItemsSection.itemNameRowLabel',
                                      )}
                                    </Label>
                                  </div>
                                  <div className="w-full min-w-0 flex-1">
                                    <Controller
                                      name={`updateOrderItems.${index}.itemName`}
                                      control={control}
                                      render={({ field: nameField, fieldState }) => (
                                        <div className="w-full">
                                          {isItemNotFound ? (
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
                                                'order.update:form.updateOrderItemsSection.itemName.placeholder',
                                              )}
                                              disabled={readOnly || isExistingItem}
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
                                              className="w-full max-md:!w-full"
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
                              <div className="ml-auto w-24 shrink-0 max-md:mx-auto max-md:ml-0">
                                <ItemThumbnail
                                  salesPageURL={
                                    updateOrderItems[index]?.salesPageURL ??
                                    itemDetailMap[updateOrderItems[index]?.itemNo ?? '']
                                      ?.salesPageURL ??
                                    undefined
                                  }
                                  itemTypeCode={
                                    itemDetailMap[updateOrderItems[index]?.itemNo ?? '']
                                      ?.itemTypeCode ?? undefined
                                  }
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
                                          {t(
                                            'order.update:form.updateOrderItemsSection.unitPrice.label',
                                          )}
                                          <HintTooltipAuto
                                            i18nKey="order.update:form.updateOrderItemsSection.unitPrice.label"
                                            fallbackHintKey="unitPrice"
                                          />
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
                                          'order.update:form.updateOrderItemsSection.unitPrice.placeholder',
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
                                  defaultValue={field.qtyOrder ?? 0}
                                  render={({ field: qtyField, fieldState }) => (
                                    <div>
                                      <Label
                                        htmlFor={`updateOrderItems.${index}.qtyOrder`}
                                        className="text-base flex items-center gap-1"
                                      >
                                        {t(
                                          'order.update:form.updateOrderItemsSection.qtyOrder.label',
                                        )}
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
                                        disabled={
                                          readOnly ||
                                          isSetComponent ||
                                          isQtyOrderReadonly(currentItem?.siteAllocateState)
                                        }
                                        placeholder={t(
                                          'order.update:form.updateOrderItemsSection.qtyOrder.placeholder',
                                        )}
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
                                  {t(
                                    'order.update:form.updateOrderItemsSection.qtySiteAllocate.label',
                                  )}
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
                                    {t('order.update:form.updateOrderItemsSection.subTotal.label')}
                                    <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.subTotal.label" />
                                  </span>
                                </Label>
                                {isSetComponent ? (
                                  <div className="h-10 px-3 rounded-md border border-gray-200 bg-gray-50 text-gray-700 flex items-center justify-center text-sm font-medium">
                                    {t(
                                      'order.update:form.updateOrderItemsSection.setComponentLabel',
                                    )}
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
                          className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                          onClick={() =>
                            !readOnly && setDeleteItemConfirmDialog({ open: true, index })
                          }
                          disabled={readOnly || isSetComponent}
                          aria-label={t('order.update:form.updateOrderItemsSection.deleteButton')}
                        >
                          <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
                            {t('order.update:form.updateOrderItemsSection.deleteButton')}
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
                    readOnly
                      ? undefined
                      : append({
                          ecIdNo: '',
                          custOrderNo: '',
                          qtyOrder: 1,
                          originalQtyOrder: 0,
                          isNew: true,
                          // For UI display only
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
                  {t('order.update:form.updateOrderItemsSection.addItem')}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
                <div className="col-span-1">
                  <Controller
                    name="amtPurchaseTotal"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="amtPurchaseTotal" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.update:form.updateOrderItemsSection.amtPurchaseTotal.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtPurchaseTotal.label" />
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
                    name="amtPointUsing"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="amtPointUsing" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.update:form.updateOrderItemsSection.amtPointUsing.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtPointUsing.label" />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="amtPointUsing"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.amtPointUsing.placeholder',
                          )}
                          value={field.value?.toString() ?? ''}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === '' ? '' : Number(value));
                          }}
                          disabled={readOnly}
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
                    name="amtCouponUsing"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="amtCouponUsing" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.update:form.updateOrderItemsSection.amtCouponUsing.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtCouponUsing.label" />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="amtCouponUsing"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.amtCouponUsing.placeholder',
                          )}
                          value={field.value?.toString() ?? ''}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === '' ? '' : Number(value));
                          }}
                          disabled={readOnly}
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
                      <>
                        <Label htmlFor="amtDiscount" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.update:form.updateOrderItemsSection.amtDiscount.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtDiscount.label" />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtDiscount"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.amtDiscount.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pl-12"
                          disabled={readOnly}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="md:col-span-1 md:col-start-3">
                  <Controller
                    name="taxCost"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Label htmlFor="taxCost" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.update:form.updateOrderItemsSection.taxCost.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.taxCost.label" />
                          </span>
                        </Label>
                        <Input
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="taxCost"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.taxCost.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pl-12"
                          disabled={readOnly}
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
                            {t('order.update:form.updateOrderItemsSection.amtTotal.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtTotal.label" />
                          </span>
                        </Label>
                        <Input
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtTotal"
                          type="number"
                          value={field.value?.toString() || ''}
                          disabled
                          className="pl-12"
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
                          {t('order.update:form.updateOrderItemsSection.amtShippingCharge.label')}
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
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.amtShippingCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pl-12"
                          disabled={readOnly}
                        />
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                {!hideCodCharge && (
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
                            {t('order.update:form.updateOrderItemsSection.amtCodCharge.label')}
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
                            placeholder={t(
                              'order.update:form.updateOrderItemsSection.amtCodCharge.placeholder',
                            )}
                            value={field.value?.toString() || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? undefined : Number.parseFloat(value));
                            }}
                            className="pl-12"
                            disabled={readOnly}
                          />
                          {fieldState.error && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </>
                      )}
                    />
                  </div>
                )}
                <div className="col-span-1">
                  <Controller
                    name="amtWrappingCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label htmlFor="amtWrappingCharge" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.update:form.updateOrderItemsSection.amtWrappingCharge.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtWrappingCharge.label" />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtWrappingCharge"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.amtWrappingCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pl-12"
                          disabled={readOnly}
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
                            {t('order.update:form.updateOrderItemsSection.amtSundryCharge.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtSundryCharge.label" />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="amtSundryCharge"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.update:form.updateOrderItemsSection.amtSundryCharge.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pl-12"
                          disabled={readOnly}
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
                            {t('order.update:form.updateOrderItemsSection.amtPaymentTotal.label')}
                            <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.amtPaymentTotal.label" />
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
                          className="pl-12"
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
                        <Label htmlFor="paymentMethodCode" className="text-base">
                          <Badge size="sm" className="mr-1.5">
                            {t('common:required')}
                          </Badge>
                          {t('order.update:form.updateOrderItemsSection.paymentMethodCode.label')}
                        </Label>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={readOnly}
                        >
                          <SelectTrigger
                            aria-invalid={!!fieldState.error}
                            id="paymentMethodCode"
                            className={
                              readOnly ? 'w-full bg-gray-50 text-gray-600' : 'bg-white w-full'
                            }
                          >
                            <SelectValue
                              placeholder={t(
                                'order.update:form.updateOrderItemsSection.paymentMethodCode.placeholder',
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
                      {t('order.update:form.updateOrderItemsSection.cntPurchased.label')}
                      <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.cntPurchased.label" />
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
                      {t('order.update:form.updateOrderItemsSection.cntSubscription.label')}
                      <HintTooltipAuto i18nKey="order.update:form.updateOrderItemsSection.cntSubscription.label" />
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
        title={t('order.update:form.updateOrderItemsSection.deleteItemConfirmDialog.title')}
        message={t('order.update:form.updateOrderItemsSection.deleteItemConfirmDialog.message')}
        confirmText={t(
          'order.update:form.updateOrderItemsSection.deleteItemConfirmDialog.confirmButton',
        )}
        cancelText={t(
          'order.update:form.updateOrderItemsSection.deleteItemConfirmDialog.cancelButton',
        )}
        onConfirm={handleDeleteItemConfirm}
        loadingText={t('common:deleting')}
        variant="danger"
      />
    </>
  );
};

export default OrderUpdateItemsSection;
