import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AddIcon,
  Badge,
  Button,
  DatePicker,
  HintTooltip,
  Input,
  Label,
  Separator,
  Switch,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import React from 'react';
import type { UseFormSetValue } from 'react-hook-form';
import { type Control, Controller, useFieldArray, useWatch } from 'react-hook-form';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { DateUtil } from '../../../../utils/dateUtil';
import { itemApi } from '../../../items/api';
import type { CreateArrivalPlanFormType } from '../../form';

type ItemsSectionProps = {
  control: Control<CreateArrivalPlanFormType>;
  setValue: UseFormSetValue<CreateArrivalPlanFormType>;
};

const ArrivalCreateItemsSection: React.FC<ItemsSectionProps> = ({ control, setValue }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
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

  const watchedItems = useWatch({
    control,
    name: 'items',
  }) as CreateArrivalPlanFormType['items'] | undefined;
  const currentItems = watchedItems ?? [];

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

  const [daysBeforeMap, setDaysBeforeMap] = React.useState<Record<string, number | undefined>>({});
  const [itemDetailMap, setItemDetailMap] = React.useState<
    Record<
      string,
      {
        salesPageURL?: string;
        itemTypeCode?: string;
        itemName?: string;
        idManageFlag?: boolean;
      }
    >
  >({});

  const handleItemSelect = async (index: number, itemNo: string) => {
    if (!itemNo) return;
    if (itemNo in itemDetailMap) {
      const cached = itemDetailMap[itemNo];
      if ('idManageFlag' in cached) {
        setValue(`items.${index}.itemName`, cached.itemName ?? '');
        setValue(`items.${index}.idManageFlag`, Boolean(cached.idManageFlag));
      }
      return;
    }
    try {
      const detail = await itemApi.getItem(itemNo);
      setValue(`items.${index}.itemName`, detail.itemName ?? '');
      setValue(`items.${index}.idManageFlag`, Boolean(detail.idManageFlag));
      const days = detail.daysBeforeShippingDeadline ?? undefined;
      setDaysBeforeMap((prev) => ({ ...prev, [itemNo]: days }));
      setItemDetailMap((prev) => ({
        ...prev,
        [itemNo]: {
          salesPageURL: detail.salesPageURL,
          itemTypeCode: detail.itemTypeCode,
          itemName: detail.itemName ?? '',
          idManageFlag: Boolean(detail.idManageFlag),
        },
      }));
    } catch {
      setItemDetailMap((prev) => ({ ...prev, [itemNo]: {} }));
    }
  };

  const handleItemSelectByName = (index: number, code: string) => {
    if (!code) {
      setValue(`items.${index}.itemNo`, '');
      setValue(`items.${index}.itemName`, '');
      setValue(`items.${index}.idManageFlag`, false);
      return;
    }
    const selected = itemNoList.find((item) => item.code === code);
    if (selected) {
      setValue(`items.${index}.itemNo`, selected.code);
      setValue(`items.${index}.itemName`, selected.name ?? '');
      setValue(`items.${index}.idManageFlag`, Boolean(selected.idManageFlag));
      void handleItemSelect(index, selected.code);
      return;
    }
    setValue(`items.${index}.itemNo`, code);
    void handleItemSelect(index, code);
  };

  const handleAddItem = () => {
    append({
      itemNo: '',
      itemName: '',
      idManageFlag: false,
      qtyPOOrigin: 1,
      lotNo: '',
      dateExpiration: '',
      dateShippingDeadline: '',
      enableMixedSorting: false,
      enableBarcodeAttachment: false,
      enableQuantityInspection: false,
      enableBubbleWrap: false,
      enableDoubleBubbleWrap: false,
      enablePutInBag: false,
      enableFlyerPrinting: false,
      enableAdvancePayment: false,
      enableBtoBReturn: false,
      enableSpecialIncidentalWork: false,
      enableCheckExpirationDate: false,
      enableRegisterItemSize: false,
    });
  };

  const hasItemsError = !!control._formState.errors.items;

  return (
    <>
      <AccordionItem value="arrival-items">
        <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
          <div>
            {t('arrival.create:form.items.title')}
            <span className="text-red-500 ml-4 text-sm font-normal">
              {hasItemsError && t('arrival.create:form.items.error')}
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
              {fields.map((field, index) => {
                const currentItem = currentItems[index];
                const selectedFromList = itemNoList.find(
                  (item) => item.code === currentItem?.itemNo,
                );
                const displayItemName =
                  selectedFromList?.name ??
                  selectedFromList?.code ??
                  currentItem?.itemName ??
                  t('arrival.create:form.items.itemName.placeholder');

                return (
                  <div
                    key={field.id}
                    className="rounded bg-white flex flex-col md:flex-row md:items-center w-full border border-solid border-gray-200"
                  >
                    <AccordionItem className="flex-1 min-w-0" value={`arrival-item-${index}`}>
                      <AccordionTrigger size="lg" iconPosition="end" className="px-4 font-semibold">
                        <p className="text-base">
                          {t('arrival.create:form.items.item')} {index + 1}
                        </p>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="gap-6 px-4 py-2">
                          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                            <div className="grid min-w-0 gap-4">
                              {/* Item Code */}
                              <div className="grid min-w-0 grid-cols-1 items-start gap-2 md:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] md:items-center">
                                <Controller
                                  name={`items.${index}.itemNo`}
                                  control={control}
                                  render={({ field: itemField, fieldState }) => (
                                    <>
                                      <Label
                                        htmlFor={`items.${index}.itemNo`}
                                        className="text-base flex items-center whitespace-nowrap justify-start text-left"
                                      >
                                        <Badge size="sm" className="mr-1.5">
                                          {t('common:required')}
                                        </Badge>
                                        {t('arrival.create:form.items.itemNo.label')}
                                      </Label>
                                      <div className="w-full min-w-0">
                                        <ComboboxWithResolvedValue
                                          aria-invalid={!!fieldState.error}
                                          name={`items.${index}.itemNo`}
                                          placeholder={t(
                                            'arrival.create:form.items.itemNo.placeholder',
                                          )}
                                          value={itemField.value ?? ''}
                                          onValueChange={(value) => {
                                            itemField.onChange(value);
                                            if (!value) {
                                              setValue(`items.${index}.itemName`, '');
                                              setValue(`items.${index}.idManageFlag`, false);
                                              return;
                                            }
                                            const selected = itemNoList.find(
                                              (i) => i.code === value,
                                            );
                                            if (selected) {
                                              setValue(
                                                `items.${index}.itemName`,
                                                selected.name ?? '',
                                              );
                                              setValue(
                                                `items.${index}.idManageFlag`,
                                                Boolean(selected.idManageFlag),
                                              );
                                            } else {
                                              setValue(`items.${index}.idManageFlag`, false);
                                            }
                                            void handleItemSelect(index, value);
                                          }}
                                          options={itemNoOptions}
                                          onSearchChange={handleItemNoSearchChange}
                                          isLoading={isSearching}
                                          className="w-full"
                                        />
                                        {fieldState.error?.message && (
                                          <p className="mt-1 text-sm text-red-500">
                                            {fieldState.error.message}
                                          </p>
                                        )}
                                      </div>
                                      <div className="hidden md:block" />
                                    </>
                                  )}
                                />
                              </div>

                              {/* Item Name - separate line, label on left */}
                              <div className="grid min-w-0 grid-cols-1 items-start gap-2 md:grid-cols-[8rem_minmax(0,1fr)] md:items-center">
                                <Controller
                                  name={`items.${index}.itemName`}
                                  control={control}
                                  render={({ field: _nameField, fieldState }) => (
                                    <>
                                      <Label
                                        htmlFor={`items.${index}.itemName`}
                                        className="text-base flex items-center whitespace-nowrap justify-start text-left"
                                      >
                                        <Badge size="sm" className="mr-1.5">
                                          {t('common:required')}
                                        </Badge>
                                        {t('arrival.create:form.items.itemName.label')}
                                      </Label>
                                      <div className="w-full min-w-0">
                                        <ComboboxWithResolvedValue
                                          aria-invalid={!!fieldState.error}
                                          name={`items.${index}.itemName`}
                                          placeholder={t(
                                            'arrival.create:form.items.itemName.placeholder',
                                          )}
                                          value={currentItems[index]?.itemNo ?? ''}
                                          fallbackLabel={currentItems[index]?.itemName ?? ''}
                                          onValueChange={(code) => {
                                            handleItemSelectByName(index, code);
                                          }}
                                          options={itemNameOptions}
                                          onSearchChange={handleItemNameSearchChange}
                                          isLoading={isSearching}
                                          className="w-full"
                                        />
                                        {fieldState.error?.message && (
                                          <p className="mt-1 text-sm text-red-500">
                                            {fieldState.error.message}
                                          </p>
                                        )}
                                      </div>
                                    </>
                                  )}
                                />
                              </div>
                            </div>
                            {/* Image placeholder on the right */}
                            <div className="w-24 shrink-0 md:justify-self-end">
                              <ItemThumbnail
                                salesPageURL={
                                  itemDetailMap[currentItem?.itemNo ?? '']?.salesPageURL
                                }
                                itemTypeCode={
                                  itemDetailMap[currentItem?.itemNo ?? '']?.itemTypeCode
                                }
                                displayItemName={displayItemName}
                              />
                            </div>
                          </div>
                          {/* Row 2: Quantity and Lot No */}
                          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
                            {/* Quantity */}
                            <div>
                              <Controller
                                name={`items.${index}.qtyPOOrigin`}
                                control={control}
                                render={({ field: qtyField, fieldState }) => (
                                  <div>
                                    <Label
                                      htmlFor={`items.${index}.qtyPOOrigin`}
                                      className="text-base flex items-center gap-1"
                                    >
                                      <Badge size="sm" className="mr-1.5">
                                        {t('common:required')}
                                      </Badge>
                                      {t('arrival.create:form.items.qtyPOOrigin.label')}
                                      <HintTooltip
                                        description={t('hint-tooltip:qtyPOOrigin.description')}
                                        linkTarget="_blank"
                                      />
                                    </Label>
                                    <Input
                                      aria-invalid={!!fieldState.error}
                                      id={`items.${index}.qtyPOOrigin`}
                                      type="number"
                                      min={1}
                                      placeholder={t(
                                        'arrival.create:form.items.qtyPOOrigin.placeholder',
                                      )}
                                      value={qtyField.value?.toString() ?? ''}
                                      onChange={(event) => {
                                        const value = event.target.value;
                                        qtyField.onChange(value === '' ? '' : Number(value));
                                      }}
                                      className="w-full"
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

                            {/* Lot No */}
                            <div>
                              <Controller
                                name={`items.${index}.lotNo`}
                                control={control}
                                render={({ field: lotField, fieldState }) => (
                                  <div>
                                    <Label
                                      htmlFor={`items.${index}.lotNo`}
                                      className="text-base flex items-center gap-1"
                                    >
                                      {currentItem?.idManageFlag && (
                                        <Badge size="sm" className="mr-1.5">
                                          {t('common:required')}
                                        </Badge>
                                      )}
                                      <span className="inline-flex items-center gap-1">
                                        {t('arrival.create:form.items.lotNo.label')}
                                        <HintTooltipAuto i18nKey="arrival.create:form.items.lotNo.label" />
                                      </span>
                                    </Label>
                                    <Input
                                      aria-invalid={!!fieldState.error}
                                      id={`items.${index}.lotNo`}
                                      placeholder={t('arrival.create:form.items.lotNo.placeholder')}
                                      value={lotField.value ?? ''}
                                      onChange={lotField.onChange}
                                      className="w-full"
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

                          <Separator className="my-6" />
                          {/* Row 3: Expiration Date and Shipping Deadline */}
                          <div className="text-base font-bold">
                            {t('arrival.create:form.items.expirationInfo.title')}
                          </div>
                          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                            {/* Expiration Date */}
                            <div>
                              <Controller
                                name={`items.${index}.dateExpiration`}
                                control={control}
                                render={({ field: expField, fieldState }) => (
                                  <div>
                                    <Label
                                      htmlFor={`items.${index}.dateExpiration`}
                                      className="text-base flex items-center gap-1"
                                    >
                                      {t('arrival.create:form.items.dateExpiration.label')}
                                      <HintTooltip
                                        description={t('hint-tooltip:dateExpiration.description')}
                                        linkLabel={t('hint-tooltip:dateExpiration.linkLabel')}
                                        linkUrl={t('hint-tooltip:dateExpiration.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                    </Label>
                                    <DatePicker
                                      aria-invalid={!!fieldState.error}
                                      id={`items.${index}.dateExpiration`}
                                      className="w-full"
                                      placeholder={t(
                                        'arrival.create:form.items.dateExpiration.placeholder',
                                      )}
                                      date={
                                        expField.value
                                          ? DateUtil.parseYYYYMMDDToDate(expField.value)
                                          : undefined
                                      }
                                      onDateChange={(value) => {
                                        const formatted = DateUtil.formatDateToYYYYMMDD(value);
                                        expField.onChange(formatted ?? '');

                                        // Auto-complement shipping deadline when expiration is set
                                        // and shipping deadline is still empty.
                                        if (!formatted) return;
                                        if (currentItem?.dateShippingDeadline) return;

                                        const days = daysBeforeMap[currentItem?.itemNo ?? ''];
                                        if (typeof days !== 'number' || days <= 0) return;

                                        setValue(
                                          `items.${index}.dateShippingDeadline`,
                                          DateUtil.subtractDays(formatted, days),
                                        );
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

                            {/* Shipping Deadline */}
                            <div>
                              <Controller
                                name={`items.${index}.dateShippingDeadline`}
                                control={control}
                                render={({ field: deadlineField, fieldState }) => (
                                  <div>
                                    <Label
                                      htmlFor={`items.${index}.dateShippingDeadline`}
                                      className="text-base flex items-center gap-1"
                                    >
                                      {t('arrival.create:form.items.dateShippingDeadline.label')}
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:dateShippingDeadline.description',
                                        )}
                                        linkLabel={t('hint-tooltip:dateShippingDeadline.linkLabel')}
                                        linkUrl={t('hint-tooltip:dateShippingDeadline.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                    </Label>
                                    <DatePicker
                                      id={`items.${index}.dateShippingDeadline`}
                                      className="w-full"
                                      placeholder={t(
                                        'arrival.create:form.items.dateShippingDeadline.placeholder',
                                      )}
                                      date={DateUtil.parseYYYYMMDDToDate(deadlineField.value)}
                                      onDateChange={(date) => {
                                        deadlineField.onChange(
                                          DateUtil.formatDateToYYYYMMDD(date) ?? '',
                                        );
                                      }}
                                    />
                                    {fieldState.error?.message && (
                                      <p className="mt-1 text-sm text-red-500">
                                        {fieldState.error.message}
                                      </p>
                                    )}
                                    <p className="mt-1 text-sm text-gray-500">
                                      {t('arrival.create:form.items.dateShippingDeadline.note')}
                                    </p>
                                  </div>
                                )}
                              />
                            </div>
                          </div>

                          <Separator className="my-6" />
                          <div className="text-base font-bold">
                            {t('arrival.create:form.items.processingInstructions.title')}
                          </div>
                          {/* Toggle Switches - 3 columns with fixed spacing and aligned switches */}
                          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-[290px_290px_290px] md:justify-between md:gap-x-0">
                            {/* Column 1 */}
                            <div className="space-y-4">
                              <Controller
                                name={`items.${index}.enableMixedSorting`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableMixedSorting`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableMixedSorting.description',
                                        )}
                                        linkLabel={t('hint-tooltip:enableMixedSorting.linkLabel')}
                                        linkUrl={t('hint-tooltip:enableMixedSorting.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableMixedSorting.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableMixedSorting`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableBubbleWrap`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableBubbleWrap`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t('hint-tooltip:enableBubbleWrap.description')}
                                        linkLabel={t('hint-tooltip:enableBubbleWrap.linkLabel')}
                                        linkUrl={t('hint-tooltip:enableBubbleWrap.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableBubbleWrap.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableBubbleWrap`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableFlyerPrinting`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableFlyerPrinting`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableFlyerPrinting.description',
                                        )}
                                        linkLabel={t('hint-tooltip:enableFlyerPrinting.linkLabel')}
                                        linkUrl={t('hint-tooltip:enableFlyerPrinting.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableFlyerPrinting.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableFlyerPrinting`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableSpecialIncidentalWork`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableSpecialIncidentalWork`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableSpecialIncidentalWork.description',
                                        )}
                                        linkTarget="_blank"
                                      />
                                      {t(
                                        'arrival.create:form.items.enableSpecialIncidentalWork.label',
                                      )}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableSpecialIncidentalWork`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                            </div>

                            {/* Column 2 */}
                            <div className="space-y-4">
                              <Controller
                                name={`items.${index}.enableBarcodeAttachment`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableBarcodeAttachment`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableBarcodeAttachment.description',
                                        )}
                                        linkLabel={t(
                                          'hint-tooltip:enableBarcodeAttachment.linkLabel',
                                        )}
                                        linkUrl={t('hint-tooltip:enableBarcodeAttachment.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableBarcodeAttachment.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableBarcodeAttachment`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableDoubleBubbleWrap`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableDoubleBubbleWrap`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableDoubleBubbleWrap.description',
                                        )}
                                        linkLabel={t(
                                          'hint-tooltip:enableDoubleBubbleWrap.linkLabel',
                                        )}
                                        linkUrl={t('hint-tooltip:enableDoubleBubbleWrap.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableDoubleBubbleWrap.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableDoubleBubbleWrap`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableAdvancePayment`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableAdvancePayment`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableAdvancePayment.description',
                                        )}
                                        linkLabel={t('hint-tooltip:enableAdvancePayment.linkLabel')}
                                        linkUrl={t('hint-tooltip:enableAdvancePayment.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableAdvancePayment.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableAdvancePayment`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableCheckExpirationDate`}
                                control={control}
                                render={({ field: switchField, fieldState: switchFieldState }) => (
                                  <div className="flex flex-col flex-1 min-w-0">
                                    <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                      <Label
                                        htmlFor={`items.${index}.enableCheckExpirationDate`}
                                        className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                      >
                                        <span className="inline-flex items-center gap-1">
                                          <HintTooltipAuto
                                            i18nKey="arrival.create:form.items.enableCheckExpirationDate.label"
                                            fallbackHintKey="enableCheckExpirationDate"
                                          />
                                          {t(
                                            'arrival.create:form.items.enableCheckExpirationDate.label',
                                          )}
                                        </span>
                                      </Label>
                                      <Switch
                                        id={`items.${index}.enableCheckExpirationDate`}
                                        checked={switchField.value}
                                        onCheckedChange={switchField.onChange}
                                        className="flex-shrink-0"
                                      />
                                    </div>
                                    {switchFieldState.error?.message && (
                                      <p className="mt-1 text-sm text-red-500">
                                        {switchFieldState.error.message}
                                      </p>
                                    )}
                                  </div>
                                )}
                              />
                            </div>

                            {/* Column 3 */}
                            <div className="space-y-4">
                              <Controller
                                name={`items.${index}.enableQuantityInspection`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableQuantityInspection`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableQuantityInspection.description',
                                        )}
                                        linkLabel={t(
                                          'hint-tooltip:enableQuantityInspection.linkLabel',
                                        )}
                                        linkUrl={t('hint-tooltip:enableQuantityInspection.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t(
                                        'arrival.create:form.items.enableQuantityInspection.label',
                                      )}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableQuantityInspection`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enablePutInBag`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enablePutInBag`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t('hint-tooltip:enablePutInBag.description')}
                                        linkLabel={t('hint-tooltip:enablePutInBag.linkLabel')}
                                        linkUrl={t('hint-tooltip:enablePutInBag.linkUrl')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enablePutInBag.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enablePutInBag`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableBtoBReturn`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableBtoBReturn`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t('hint-tooltip:enableBtoBReturn.description')}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableBtoBReturn.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableBtoBReturn`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                              <Controller
                                name={`items.${index}.enableRegisterItemSize`}
                                control={control}
                                render={({ field: switchField }) => (
                                  <div className="flex w-full flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
                                    <Label
                                      htmlFor={`items.${index}.enableRegisterItemSize`}
                                      className="text-base min-w-0 flex items-center gap-1 max-md:w-full md:flex-1 md:mr-3"
                                    >
                                      <HintTooltip
                                        description={t(
                                          'hint-tooltip:enableRegisterItemSize.description',
                                        )}
                                        linkTarget="_blank"
                                      />
                                      {t('arrival.create:form.items.enableRegisterItemSize.label')}
                                    </Label>
                                    <Switch
                                      id={`items.${index}.enableRegisterItemSize`}
                                      checked={switchField.value}
                                      onCheckedChange={switchField.onChange}
                                      className="flex-shrink-0"
                                    />
                                  </div>
                                )}
                              />
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                    <div className="set-item-delete-strip max-md:w-full max-md:shrink-0 max-md:border-t max-md:border-gray-300 md:self-stretch">
                      <button
                        type="button"
                        className="flex w-8 shrink-0 items-center justify-center self-stretch border-l hover:bg-red-50 bg-transparent border-0 max-md:w-full max-md:border-0 max-md:py-3.5 max-md:min-h-[44px] max-md:rounded-b max-md:text-center md:h-full"
                        onClick={() => {
                          if (fields.length <= 1) {
                            toast.error(
                              t('arrival.create:form.items.validation.cannotRemoveLastItem'),
                            );
                            return;
                          }
                          setDeleteItemConfirmDialog({ open: true, index });
                        }}
                        aria-label={t('arrival.create:form.items.delete')}
                      >
                        <span className="relative w-fit md:rotate-[90.00deg] [font-family:'FOT-UDKakugo\\_Large_Pr6N-M',Helvetica] text-red-500 text-sm max-md:text-sm max-md:font-medium max-md:inline-block">
                          {t('arrival.create:form.items.delete')}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add Item Button */}
              <Button type="button" variant="outline" className="mt-4" onClick={handleAddItem}>
                <AddIcon className="mr-2 h-4 w-4" />
                {t('arrival.create:form.items.addItem')}
              </Button>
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

export default ArrivalCreateItemsSection;
