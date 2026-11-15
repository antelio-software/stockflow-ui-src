import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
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
import { type FC, useEffect, useRef } from 'react';
import { Controller, useFieldArray, useWatch } from 'react-hook-form';

import { OrderShippedSectionId } from '.';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import type { UpdateOrderItemFormType } from '../../form/order-update-form';
import type { OrderShippedSectionProps } from './types';

type NumericLike = number | string | '' | null | undefined;

const toSafeNumber = (value: NumericLike) => {
  const n = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const calculateOrderShippedAmounts = ({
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
    // Set components are included in parent item price.
    if (item.parentCustOrderNo) {
      return sum;
    }
    return sum + toSafeNumber(item.unitPrice) * toSafeNumber(item.qtyOrder);
  }, 0);

  const totalAmount =
    purchaseTotal +
    toSafeNumber(taxCost) -
    toSafeNumber(amtDiscount) -
    toSafeNumber(amtPointUsing) -
    toSafeNumber(amtCouponUsing);
  const paymentTotal =
    totalAmount +
    toSafeNumber(amtShippingCharge) +
    toSafeNumber(amtCodCharge) +
    toSafeNumber(amtWrappingCharge) +
    toSafeNumber(amtSundryCharge);

  return { purchaseTotal, totalAmount, paymentTotal };
};

const OrderShippedItemsSection: FC<
  OrderShippedSectionProps & {
    cntPurchased: number;
    cntSubscription: number;
  }
> = ({ control, setValue, cntPurchased, cntSubscription, isReadOnly }) => {
  const { paymentMethods } = usePaymentMethods();
  const readOnly = Boolean(isReadOnly);
  const { fields } = useFieldArray({
    control,
    name: 'updateOrderItems',
  });

  const { itemNoList, isLoading: isLoadingItems, isFetching: isFetchingItems } = useItemSearch();

  const watchedupdateOrderItems = useWatch({
    control,
    name: 'updateOrderItems',
  }) as UpdateOrderItemFormType[] | undefined;
  const updateOrderItems = watchedupdateOrderItems ?? [];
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

  useEffect(() => {
    if (!setValue) {
      return;
    }
    const { purchaseTotal, totalAmount, paymentTotal } = calculateOrderShippedAmounts({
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

    const calcKey = `${purchaseTotal}_${totalAmount}_${paymentTotal}`;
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
    setValue,
    taxCost,
    updateOrderItems,
  ]);

  const hasItemsError = !!control._formState.errors.updateOrderItems;

  return (
    <AccordionItem value={OrderShippedSectionId.ORDER_ITEMS}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <div>
          {t('order.shipped:form.updateOrderItemsSection.title')}
          <span className="text-red-500 ml-4 text-sm font-normal">
            {hasItemsError && t('order.shipped:form.updateOrderItemsSection.error')}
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
                const isSetComponent = Boolean(currentItem?.parentCustOrderNo);
                const selectedFromList = itemNoList.find(
                  (item) => item.code === currentItem?.itemNo,
                );
                const displayItemName =
                  currentItem?.itemName ?? selectedFromList?.name ?? selectedFromList?.code ?? '';

                return (
                  <div
                    key={field.id}
                    className="flex mt-2 rounded bg-white border border-solid border-gray-200"
                  >
                    <AccordionItem className="flex-1" value={`order-item-${index}`}>
                      <AccordionTrigger size="lg" iconPosition="end" className="px-4 font-semibold">
                        <p className="text-base">
                          {t('order.shipped:form.updateOrderItemsSection.item')} {index + 1}
                          {isSetComponent ? (
                            <Badge variant="default" className="ml-2">
                              {t('order.shipped:form.updateOrderItemsSection.setComponentBadge')}
                            </Badge>
                          ) : null}
                          <Badge variant="recommended" className="ml-4">
                            {currentItem.siteAllocateState}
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
                                    {t('order.shipped:form.updateOrderItemsSection.itemNo.label')}
                                  </Label>
                                </div>
                                <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2">
                                  <Controller
                                    name={`updateOrderItems.${index}.itemNo`}
                                    control={control}
                                    render={({ field: itemField }) => (
                                      <Input
                                        id={`updateOrderItems.${index}.ecItemNo`}
                                        disabled
                                        value={itemField.value ?? ''}
                                      />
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
                                          'order.shipped:form.updateOrderItemsSection.gtinCode.placeholder',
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
                                    {t('order.shipped:form.updateOrderItemsSection.itemName.label')}
                                  </Label>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <Controller
                                    name={`updateOrderItems.${index}.itemName`}
                                    control={control}
                                    render={({ field: nameField }) => (
                                      <Input
                                        id={`updateOrderItems.${index}.itemName`}
                                        disabled
                                        value={nameField.value ?? ''}
                                      />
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
                                        {t(
                                          'order.shipped:form.updateOrderItemsSection.unitPrice.label',
                                        )}
                                        <HintTooltipAuto
                                          i18nKey="order.shipped:form.updateOrderItemsSection.unitPrice.label"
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
                                      placeholder={t(
                                        'order.shipped:form.updateOrderItemsSection.unitPrice.placeholder',
                                      )}
                                      disabled
                                      value={unitPriceField.value?.toString() || ''}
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
                                      {t(
                                        'order.shipped:form.updateOrderItemsSection.qtyOrder.label',
                                      )}
                                    </Label>
                                    <Input
                                      aria-invalid={!!fieldState.error}
                                      id={`updateOrderItems.${index}.qtyOrder`}
                                      type="number"
                                      min={0}
                                      disabled
                                      value={qtyField.value?.toString() ?? ''}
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
                                  'order.shipped:form.updateOrderItemsSection.qtySiteAllocate.label',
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
                                  {t('order.shipped:form.updateOrderItemsSection.subTotal.label')}
                                  <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.subTotal.label" />
                                </span>
                              </Label>
                              {isSetComponent ? (
                                <div className="h-10 px-3 rounded-md border border-gray-200 bg-gray-50 text-gray-700 flex items-center justify-center text-sm font-medium">
                                  {t(
                                    'order.shipped:form.updateOrderItemsSection.setComponentLabel',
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
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="col-span-1">
                <Controller
                  name="amtPurchaseTotal"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="flex flex-col">
                      <Label htmlFor="amtPurchaseTotal" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.amtPurchaseTotal.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtPurchaseTotal.label" />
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
                          {t('order.shipped:form.updateOrderItemsSection.amtPointUsing.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtPointUsing.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="amtPointUsing"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtPointUsing.placeholder',
                        )}
                        disabled={readOnly}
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
              <div className="col-span-1">
                <Controller
                  name="amtCouponUsing"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="flex flex-col">
                      <Label htmlFor="amtCouponUsing" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.amtCouponUsing.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtCouponUsing.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="amtCouponUsing"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtCouponUsing.placeholder',
                        )}
                        disabled={readOnly}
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
              <div className="col-span-1">
                <Controller
                  name="amtDiscount"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Label htmlFor="amtDiscount" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.amtDiscount.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtDiscount.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="amtDiscount"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtDiscount.placeholder',
                        )}
                        disabled={readOnly}
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : Number.parseFloat(value));
                        }}
                        className="pl-12"
                      />
                      {fieldState.error && (
                        <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                      )}
                    </>
                  )}
                />
              </div>
              <div className="col-span-1 md:col-start-3">
                <Controller
                  name="taxCost"
                  control={control}
                  render={({ field }) => (
                    <>
                      <Label htmlFor="taxCost" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.taxCost.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.taxCost.label" />
                        </span>
                      </Label>
                      <Input
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="taxCost"
                        type="number"
                        disabled
                        value={field.value?.toString() || ''}
                        className="pl-12"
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
                          {t('order.shipped:form.updateOrderItemsSection.amtTotal.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtTotal.label" />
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
                      <Label htmlFor="amtShippingCharge" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.amtShippingCharge.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtShippingCharge.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="amtShippingCharge"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtShippingCharge.placeholder',
                        )}
                        disabled={readOnly}
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : Number.parseFloat(value));
                        }}
                        className="pl-12"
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
                      <Label htmlFor="amtCodCharge" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.amtCodCharge.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtCodCharge.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="amtCodCharge"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtCodCharge.placeholder',
                        )}
                        disabled={readOnly}
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : Number.parseFloat(value));
                        }}
                        className="pl-12"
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
                          {t('order.shipped:form.updateOrderItemsSection.amtWrappingCharge.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtWrappingCharge.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="amtWrappingCharge"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtWrappingCharge.placeholder',
                        )}
                        disabled={readOnly}
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : Number.parseFloat(value));
                        }}
                        className="pl-12"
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
                          {t('order.shipped:form.updateOrderItemsSection.amtSundryCharge.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtSundryCharge.label" />
                        </span>
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="amtSundryCharge"
                        type="number"
                        placeholder={t(
                          'order.shipped:form.updateOrderItemsSection.amtSundryCharge.placeholder',
                        )}
                        disabled={readOnly}
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : Number.parseFloat(value));
                        }}
                        className="pl-12"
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
              <div className="col-span-1 md:col-start-4">
                <Controller
                  name="amtPaymentTotal"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Label htmlFor="amtPaymentTotal" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('order.shipped:form.updateOrderItemsSection.amtPaymentTotal.label')}
                          <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.amtPaymentTotal.label" />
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
                        {t('order.shipped:form.updateOrderItemsSection.paymentMethodCode.label')}
                      </Label>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={readOnly}
                      >
                        <SelectTrigger
                          aria-invalid={!!fieldState.error}
                          id="paymentMethodCode"
                          className={`w-full ${readOnly ? 'bg-gray-50 text-gray-600' : 'bg-white'}`}
                        >
                          <SelectValue
                            placeholder={t(
                              'order.shipped:form.updateOrderItemsSection.paymentMethodCode.placeholder',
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
                    {t('order.shipped:form.updateOrderItemsSection.cntPurchased.label')}
                    <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.cntPurchased.label" />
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
                    {t('order.shipped:form.updateOrderItemsSection.cntSubscription.label')}
                    <HintTooltipAuto i18nKey="order.shipped:form.updateOrderItemsSection.cntSubscription.label" />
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
  );
};

export default OrderShippedItemsSection;
