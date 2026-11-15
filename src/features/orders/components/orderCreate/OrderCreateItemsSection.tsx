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
import React from 'react';
import { Controller, useFieldArray, useWatch } from 'react-hook-form';

import { OrderCreateSectionId } from '.';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { itemApi } from '../../../items/api';
import type { CreateOrderItemFormType } from '../../form/order-create-form';
import type { ItemDetailMap } from '../types';
import type { SectionProps } from '../types';

const OrderItemsSection: React.FC<
  SectionProps & { onItemDetailMapChange?: (map: ItemDetailMap) => void }
> = ({ control, onItemDetailMapChange }) => {
  const { paymentMethods } = usePaymentMethods();
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'ecOrderItems',
  });
  const [deleteItemConfirmDialog, setDeleteItemConfirmDialog] = React.useState<{
    open: boolean;
    index: number | null;
  }>({ open: false, index: null });

  const handleDeleteItemConfirm = () => {
    if (deleteItemConfirmDialog.index !== null) {
      remove(deleteItemConfirmDialog.index);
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

  const watchedOrderItems = useWatch({
    control,
    name: 'ecOrderItems',
  }) as CreateOrderItemFormType[] | undefined;
  const toOverseas = useWatch({ control, name: 'toOverseas' }) as boolean | undefined;
  const orderItems = watchedOrderItems ?? [];
  const [itemDetailMap, setItemDetailMap] = React.useState<ItemDetailMap>({});

  const itemNoOptions = React.useMemo(
    () =>
      displayList
        .filter((item) => !!item.code)
        .map((item) => ({
          value: item.code,
          label: item.code,
        })),
    [displayList],
  );

  const itemNameOptions = React.useMemo(
    () =>
      displayList
        .filter((item) => !!item.code && !!item.name)
        .map((item) => ({
          value: item.code,
          label: item.name ?? '',
        })),
    [displayList],
  );

  /** Check if an itemNo already exists in another row */
  const isDuplicateItem = (itemNo: string, currentIndex: number): boolean => {
    if (!itemNo) return false;
    return orderItems.some((item, idx) => idx !== currentIndex && item.ecItemNo === itemNo);
  };

  const DUPLICATE_ITEM_MESSAGE = t('order.create:form.orderItemsSection.duplicateItem');

  const ensureItemDetail = React.useCallback(
    async (itemNo: string) => {
      if (!itemNo || itemNo in itemDetailMap) return;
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
          onItemDetailMapChange?.(next);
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
          onItemDetailMapChange?.(next);
          return next;
        });
      }
    },
    [itemDetailMap, onItemDetailMapChange],
  );

  React.useEffect(() => {
    for (const item of orderItems) {
      if (item?.ecItemNo) {
        void ensureItemDetail(item.ecItemNo);
      }
    }
  }, [ensureItemDetail, orderItems]);

  const handleItemSelectByNo = (index: number, itemNo: string) => {
    const current = orderItems[index];
    if (!current) return;
    if (!itemNo) {
      update(index, { ...current, ecItemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === itemNo);
    if (!selectedFromList) return;
    if (isDuplicateItem(itemNo, index)) {
      toast.error(DUPLICATE_ITEM_MESSAGE);
      update(index, { ...current, ecItemNo: '', itemName: '' });
      return;
    }
    update(index, {
      ...current,
      ecItemNo: itemNo,
      itemName: selectedFromList.name ?? current.itemName ?? '',
    });
    void ensureItemDetail(itemNo);
  };

  const handleItemSelectByName = (index: number, code: string) => {
    const current = orderItems[index];
    if (!current) return;
    if (!code) {
      update(index, { ...current, ecItemNo: '', itemName: '' });
      return;
    }
    const selectedFromList = itemNoList.find((item) => item.code === code);
    if (selectedFromList) {
      if (isDuplicateItem(selectedFromList.code, index)) {
        toast.error(DUPLICATE_ITEM_MESSAGE);
        update(index, { ...current, ecItemNo: '', itemName: '' });
        return;
      }
      update(index, {
        ...current,
        ecItemNo: selectedFromList.code,
        itemName: selectedFromList.name ?? '',
      });
      void ensureItemDetail(selectedFromList.code);
      return;
    }
  };
  const hasItemsError = !!control._formState.errors.ecOrderItems;

  return (
    <>
      <AccordionItem value={OrderCreateSectionId.ORDER_ITEMS}>
        <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
          <div>
            {t('order.create:form.orderItemsSection.title')}
            <span className="text-red-500 ml-4 text-sm font-normal">
              {hasItemsError && t('order.create:form.orderItemsSection.error')}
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
                  const currentItem = orderItems[index];
                  const selectedFromList = itemNoList.find(
                    (item) => item.code === currentItem?.ecItemNo,
                  );
                  const displayItemName =
                    currentItem?.itemName ?? selectedFromList?.name ?? selectedFromList?.code ?? '';

                  return (
                    <div
                      key={field.id}
                      className="flex rounded bg-white border border-solid border-gray-200 max-md:flex-col"
                    >
                      <AccordionItem className="flex-1" value={`order-item-${index}`}>
                        <AccordionTrigger
                          size="lg"
                          iconPosition="end"
                          className="px-4 font-semibold"
                        >
                          <p className="text-base">
                            {t('order.create:form.orderItemsSection.item')} {index + 1}
                          </p>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-4 px-4">
                            <div className="flex items-start gap-6 max-md:flex-col max-md:gap-4">
                              <div className="grid flex-1 grid-cols-1 gap-4">
                                <div className="flex items-start gap-3 max-md:flex-col">
                                  <div className="md:w-40 md:shrink-0">
                                    <Label
                                      htmlFor={`ecOrderItems.${index}.ecItemNo`}
                                      className="text-base w-full md:pt-2"
                                    >
                                      <Badge size="sm" className="mr-1.5">
                                        {t('common:required')}
                                      </Badge>
                                      {t('order.create:form.orderItemsSection.itemNo.label')}
                                    </Label>
                                  </div>
                                  <div className="w-full min-w-0 flex-1">
                                    <Controller
                                      name={`ecOrderItems.${index}.ecItemNo`}
                                      control={control}
                                      render={({ field: itemField, fieldState }) => (
                                        <div className="w-full">
                                          <ComboboxWithResolvedValue
                                            aria-invalid={!!fieldState.error}
                                            name={`ecOrderItems.${index}.ecItemNo`}
                                            placeholder={t(
                                              'order.create:form.orderItemsSection.itemNo.placeholder',
                                            )}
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
                                <div className="flex items-start gap-3 max-md:flex-col">
                                  <div className="md:w-40 md:shrink-0">
                                    <Label
                                      htmlFor={`ecOrderItems.${index}.itemName`}
                                      className="text-base w-full md:pt-2"
                                    >
                                      <Badge size="sm" className="mr-1.5">
                                        {t('common:required')}
                                      </Badge>
                                      {t('order.create:form.orderItemsSection.itemName.label')}
                                    </Label>
                                  </div>
                                  <div className="w-full min-w-0 flex-1">
                                    <Controller
                                      name={`ecOrderItems.${index}.itemName`}
                                      control={control}
                                      render={({ field: _nameField, fieldState }) => (
                                        <div className="w-full">
                                          <ComboboxWithResolvedValue
                                            aria-invalid={!!fieldState.error}
                                            name={`ecOrderItems.${index}.itemName`}
                                            placeholder={t(
                                              'order.create:form.orderItemsSection.itemName.placeholder',
                                            )}
                                            value={orderItems[index]?.ecItemNo ?? ''}
                                            fallbackLabel={orderItems[index]?.itemName ?? ''}
                                            onValueChange={(code) => {
                                              handleItemSelectByName(index, code);
                                            }}
                                            options={itemNameOptions}
                                            onSearchChange={handleItemNameSearchChange}
                                            isLoading={isSearching}
                                            className="w-full max-md:!w-full"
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
                                </div>
                              </div>
                              <div className="ml-auto w-24 shrink-0 max-md:mx-auto max-md:ml-0">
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
                            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-4 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
                              <div className="md:col-start-1 md:col-end-2">
                                <Controller
                                  name={`ecOrderItems.${index}.unitPrice`}
                                  control={control}
                                  render={({ field: unitPriceField, fieldState }) => (
                                    <>
                                      <Label
                                        htmlFor={`ecOrderItems.${index}.unitPrice`}
                                        className="text-base flex items-center gap-1.5"
                                      >
                                        {toOverseas && (
                                          <Badge size="sm">{t('common:required')}</Badge>
                                        )}
                                        <span className="inline-flex items-center gap-1">
                                          {t('order.create:form.orderItemsSection.unitPrice.label')}
                                          <HintTooltipAuto
                                            i18nKey="order.create:form.orderItemsSection.unitPrice.label"
                                            fallbackHintKey="unitPrice"
                                          />
                                        </span>
                                      </Label>
                                      <Input
                                        aria-invalid={!!fieldState.error}
                                        startAdornment={'\u00A5'}
                                        startAdornmentVariant="addon"
                                        id={`ecOrderItems.${index}.unitPrice`}
                                        type="number"
                                        min={0}
                                        placeholder={t(
                                          'order.create:form.orderItemsSection.unitPrice.placeholder',
                                        )}
                                        value={unitPriceField.value?.toString() || ''}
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
                                  name={`ecOrderItems.${index}.qtyOrder`}
                                  control={control}
                                  render={({ field: qtyField, fieldState }) => (
                                    <div>
                                      <Label
                                        htmlFor={`ecOrderItems.${index}.qtyOrder`}
                                        className="text-base"
                                      >
                                        <Badge size="sm" className="mr-1.5">
                                          {t('common:required')}
                                        </Badge>
                                        <span className="inline-flex items-center gap-1">
                                          {t('order.create:form.orderItemsSection.qtyOrder.label')}
                                          <HintTooltipAuto
                                            i18nKey="order.create:form.orderItemsSection.qtyOrder.label"
                                            fallbackHintKey="qtyOrder"
                                          />
                                        </span>
                                      </Label>
                                      <Input
                                        aria-invalid={!!fieldState.error}
                                        id={`ecOrderItems.${index}.qtyOrder`}
                                        type="number"
                                        min={1}
                                        placeholder={t(
                                          'order.create:form.orderItemsSection.qtyOrder.placeholder',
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
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                      {fields.length > 1 ? (
                        <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
                          <button
                            type="button"
                            className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
                            onClick={() => setDeleteItemConfirmDialog({ open: true, index })}
                            aria-label={t('order.create:form.orderItemsSection.deleteButton')}
                          >
                            <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
                              {t('order.create:form.orderItemsSection.deleteButton')}
                            </span>
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4"
                  onClick={() => append({ ecItemNo: '', itemName: '', qtyOrder: 1, unitPrice: '' })}
                >
                  <AddIcon />
                  {t('order.create:form.orderItemsSection.addItem')}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-md:[&>*]:col-span-1 max-md:[&>*]:col-start-1 max-md:[&>*]:col-end-2">
                <div className="md:col-span-1 md:col-start-1">
                  <Controller
                    name="amtPointUsing"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="amtPointUsing" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.create:form.orderItemsSection.amtPointUsing.label')}
                            <HintTooltipAuto i18nKey="order.create:form.orderItemsSection.amtPointUsing.label" />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="amtPointUsing"
                          type="number"
                          min={0}
                          placeholder={t(
                            'order.create:form.orderItemsSection.amtPointUsing.placeholder',
                          )}
                          value={field.value?.toString() ?? ''}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === '' ? '' : Number(value));
                          }}
                        />
                        {fieldState.error?.message && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </div>
                    )}
                  />
                </div>
                <div className="md:col-start-2 md:col-end-3">
                  <Controller
                    name="amtDiscount"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label htmlFor="amtDiscount" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            {t('order.create:form.orderItemsSection.amtDiscount.label')}
                            <HintTooltipAuto i18nKey="order.create:form.orderItemsSection.amtDiscount.label" />
                          </span>
                        </Label>
                        <div className="relative group">
                          <Input
                            aria-invalid={!!fieldState.error}
                            startAdornment={'\u00A5'}
                            startAdornmentVariant="addon"
                            id="amtDiscount"
                            type="number"
                            min={0}
                            placeholder={t(
                              'order.create:form.orderItemsSection.amtDiscount.placeholder',
                            )}
                            value={field.value?.toString() || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? undefined : Number.parseFloat(value));
                            }}
                            className="pl-12"
                          />
                        </div>
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="md:col-start-1">
                  <Controller
                    name="amtShippingCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label
                          htmlFor="amtShippingCharge"
                          className="text-base flex items-center gap-1"
                        >
                          {t('order.create:form.orderItemsSection.amtShippingCharge.label')}
                          <HintTooltip
                            description={t('hint-tooltip:amtShippingCharge.description')}
                            linkTarget="_blank"
                          />
                        </Label>
                        <div className="relative group">
                          <Input
                            aria-invalid={!!fieldState.error}
                            startAdornment={'\u00A5'}
                            startAdornmentVariant="addon"
                            id="amtShippingCharge"
                            type="number"
                            min={0}
                            placeholder={t(
                              'order.create:form.orderItemsSection.amtShippingCharge.placeholder',
                            )}
                            value={field.value?.toString() || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? undefined : Number.parseFloat(value));
                            }}
                            className="pl-12"
                          />
                        </div>
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
                <div className="md:col-start-2 ">
                  <Controller
                    name="amtCodCharge"
                    control={control}
                    render={({ field, fieldState }) => (
                      <>
                        <Label
                          htmlFor="amtCodCharge"
                          className="text-base flex items-center gap-1"
                        >
                          {t('order.create:form.orderItemsSection.amtCodCharge.label')}
                          <HintTooltip
                            description={t('hint-tooltip:amtCodCharge.description')}
                            linkTarget="_blank"
                          />
                        </Label>
                        <div className="relative group">
                          <Input
                            aria-invalid={!!fieldState.error}
                            startAdornment={'\u00A5'}
                            startAdornmentVariant="addon"
                            id="amtCodCharge"
                            type="number"
                            min={0}
                            placeholder={t(
                              'order.create:form.orderItemsSection.amtCodCharge.placeholder',
                            )}
                            value={field.value?.toString() || ''}
                            onChange={(e) => {
                              const value = e.target.value;
                              field.onChange(value === '' ? undefined : Number.parseFloat(value));
                            }}
                            className="pl-12"
                          />
                        </div>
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
                          {t('order.create:form.orderItemsSection.paymentMethodCode.label')}
                        </Label>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger
                            aria-invalid={!!fieldState.error}
                            id="paymentMethodCode"
                            className="bg-white w-full"
                          >
                            <SelectValue
                              placeholder={t(
                                'order.create:form.orderItemsSection.paymentMethodCode.placeholder',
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
        variant="danger"
      />
    </>
  );
};

export default OrderItemsSection;
