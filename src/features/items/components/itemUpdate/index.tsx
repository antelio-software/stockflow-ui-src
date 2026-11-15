import { yupResolver } from '@hookform/resolvers/yup';
import {
  Accordion,
  AnchorTabs,
  Button,
  CautionCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  toast,
} from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import React, { useCallback, useEffect, useState } from 'react';
import { FormProvider, type Resolver, useForm } from 'react-hook-form';
import { ITEM_GROUP_CODE, ITEM_TRANSPORTER_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { COMPANY_CODE_TO_DISPLAY_SUPPLIER } from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import type { ApiError } from '../../../../utils/axiosUtil';
import { useAuthStore } from '../../../auth/store';
import { type UpdateItemFormType, updateItemSchema } from '../../form';
import { useItemMutations, useItemQuery } from '../../hooks';
import ItemBaseInfoSection from './ItemBaseInfoSection';
import ItemExpirationSection from './ItemExpirationSection';
import ItemForeignShipSection from './ItemForeignShipSection';
import ItemImageSection from './ItemImageSection';
import ItemOrderSupplierSection from './ItemOrderSupplierSection';
import ItemPriceInfoSection from './ItemPriceInfoSection';
import ItemSetSection from './ItemSetSection';
import ItemSummarySection from './ItemSummarySection';
import ItemTransportSection from './ItemTransportSection';

export enum ItemUpdateSectionId {
  ITEM_IMAGE_SECTION = 'item-image-section',
  ITEM_BASE_INFO_SECTION = 'item-base-info-section',
  ITEM_PRICE_INFO_SECTION = 'item-price-info-section',
  ITEM_TRANSPORT_SECTION = 'item-transport-section',
  ITEM_ORDER_SUPPLIER_SECTION = 'item-order-supplier-section',
  ITEM_EXPIRATION_SECTION = 'item-expiration-section',
  ITEM_FOREIGN_SHIP_SECTION = 'item-foreign-ship-section',
  ITEM_SET_SECTION = 'item-set-section',
}

export const ItemUpdate: React.FC = () => {
  const companyCode = useAuthStore((state) => state.companyCode);
  const isDisplaySupplier = companyCode === COMPANY_CODE_TO_DISPLAY_SUPPLIER;

  const [accordionMultiValue, setAccordionMultiValue] = React.useState<ItemUpdateSectionId[]>(
    () => [
      ItemUpdateSectionId.ITEM_IMAGE_SECTION,
      ItemUpdateSectionId.ITEM_BASE_INFO_SECTION,
      ItemUpdateSectionId.ITEM_PRICE_INFO_SECTION,
      ItemUpdateSectionId.ITEM_TRANSPORT_SECTION,
      ...(isDisplaySupplier ? [ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION] : []),
    ],
  );

  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    message: string;
    itemNo: string;
  }>({
    open: false,
    message: '',
    itemNo: '',
  });

  const [sizeChangeWarningDialog, setSizeChangeWarningDialog] = useState<{
    open: boolean;
    pendingForm: UpdateItemFormType | null;
  }>({
    open: false,
    pendingForm: null,
  });

  const navigate = useNavigate();
  // @ts-ignore - see context
  const { itemNo } = useParams({ from: '/items/update/$itemNo' });
  const { data: itemData, isLoading, isError } = useItemQuery(itemNo);
  const { bulkDeleteItems, isDeleting } = useItemMutations();

  const methods = useForm<UpdateItemFormType>({
    resolver: yupResolver(updateItemSchema(t)) as Resolver<UpdateItemFormType>,
    defaultValues: {
      itemGroupCode: ITEM_GROUP_CODE.HOBBY,
      idManageFlag: false,
      caseShippingFlag: false,
      itemName: '',
      checkDateExpirationFlag: false,
      daysBeforeShippingDeadline: undefined,
      foreignItemFlag: false,
      setItemFlag: false,
      setItems: [],
      removeSetItemNos: [],
    },
    mode: 'onChange',
  });

  const { control, handleSubmit, reset } = methods;

  useEffect(() => {
    if (itemData) {
      const resetData = {
        itemGroupCode: itemData.itemGroupCode || ITEM_GROUP_CODE.HOBBY,
        idManageFlag: itemData.idManageFlag || false,
        caseShippingFlag: itemData.caseShippingFlag ?? false,
        itemName: itemData.itemName || '',
        itemNo: itemData.itemNo || '',
        itemTypeCode: itemData.itemTypeCode || '',
        transporterCode: itemData.transporterCode || ITEM_TRANSPORTER_CODE.YAMATO_PARCEL,
        salesPageURL: itemData.salesPageURL || '',
        gtinCode: itemData.gtinCode || '',
        unitRetailPrice: itemData.unitRetailPrice || undefined,
        unitCostPrice: itemData.unitCostPrice || undefined,
        shippingTagContentsName: itemData.shippingTagContentsName || '',
        sizeD: itemData.sizeD || undefined,
        sizeW: itemData.sizeW || undefined,
        sizeH: itemData.sizeH || undefined,
        qtyPOPoint: itemData.qtyPOPoint || undefined,
        qtyPOLot: itemData.qtyPOLot || undefined,
        supplierCode: itemData.supplierCode || '',
        itemMemo: itemData.itemMemo || '',
        checkDateExpirationFlag: itemData.checkDateExpirationFlag || false,
        daysBeforeShippingDeadline: itemData.daysBeforeShippingDeadline || undefined,
        foreignItemFlag: itemData.foreignItemFlag || false,
        hSCode: itemData.hSCode || '',
        originCountryCode: itemData.originCountryCode || '',
        productHSDescription1: itemData.productHSDescription1 || '',
        productHSDescription2: itemData.productHSDescription2 || '',
        setItemFlag: itemData.setItemFlag || false,
        setItems:
          itemData.setItems?.map((item) => ({
            itemNo: item.itemNo,
            itemName: item.itemName || '',
            quantity: item.qtyInSet || 1,
            salesPageURL: item.salesPageURL || '',
            isNew: false,
          })) || [],
        updateDateTime: itemData.updateDateTime || undefined,
      };
      reset({ ...resetData, removeSetItemNos: [] });

      if (itemData.foreignItemFlag) {
        setAccordionMultiValue((prev) =>
          prev.includes(ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION)
            ? prev
            : [...prev, ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION],
        );
      }
      if (itemData.setItemFlag) {
        setAccordionMultiValue((prev) =>
          prev.includes(ItemUpdateSectionId.ITEM_SET_SECTION)
            ? prev
            : [...prev, ItemUpdateSectionId.ITEM_SET_SECTION],
        );
      }
      if (itemData.checkDateExpirationFlag) {
        setAccordionMultiValue((prev) =>
          prev.includes(ItemUpdateSectionId.ITEM_EXPIRATION_SECTION)
            ? prev
            : [...prev, ItemUpdateSectionId.ITEM_EXPIRATION_SECTION],
        );
      }
      if (isDisplaySupplier) {
        setAccordionMultiValue((prev) =>
          prev.includes(ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION)
            ? prev
            : [...prev, ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION],
        );
      }
    }
  }, [itemData, reset, isDisplaySupplier]);

  useEffect(() => {
    if (
      isDisplaySupplier &&
      !accordionMultiValue.includes(ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION)
    ) {
      setAccordionMultiValue((prev) => [...prev, ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION]);
    }
  }, [isDisplaySupplier, accordionMultiValue]);

  useEffect(() => {
    if (isError || (!isLoading && !itemData)) {
      toast.error(t('item.update:fetchError'));
      navigate({ to: PageDef[PageEnum.ITEMS].path });
    }
  }, [isError, isLoading, itemData, navigate]);

  const handleForeignShipSectionToggle = (checked: boolean) => {
    if (checked) {
      if (!accordionMultiValue.includes(ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION)) {
        setAccordionMultiValue((prev) => [...prev, ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION]);
      }
    } else {
      setAccordionMultiValue((prev) =>
        prev.filter((value) => value !== ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION),
      );
    }
  };
  const handleExpirationSectionToggle = (checked: boolean) => {
    if (checked) {
      if (!accordionMultiValue.includes(ItemUpdateSectionId.ITEM_EXPIRATION_SECTION)) {
        setAccordionMultiValue((prev) => [...prev, ItemUpdateSectionId.ITEM_EXPIRATION_SECTION]);
      }
    } else {
      setAccordionMultiValue((prev) =>
        prev.filter((value) => value !== ItemUpdateSectionId.ITEM_EXPIRATION_SECTION),
      );
    }
  };
  const { updateItem, isUpdating } = useItemMutations();

  /** True if any of sizeD/sizeW/sizeH is smaller than the original value. */
  const isSizeReduced = useCallback(
    (form: UpdateItemFormType): boolean => {
      if (!itemData) return false;
      const reduced =
        (form.sizeD != null &&
          itemData.sizeD != null &&
          Number(form.sizeD) < Number(itemData.sizeD)) ||
        (form.sizeW != null &&
          itemData.sizeW != null &&
          Number(form.sizeW) < Number(itemData.sizeW)) ||
        (form.sizeH != null &&
          itemData.sizeH != null &&
          Number(form.sizeH) < Number(itemData.sizeH));
      return reduced;
    },
    [itemData],
  );

  const onSubmit = async (form: UpdateItemFormType) => {
    const updateDateTime = itemData?.updateDateTime || '';
    updateItem(
      { itemNo, updateDateTime, form },
      {
        onSuccess: () => {
          navigate({ to: PageDef[PageEnum.ITEMS].path }); // Navigate back to items list on success
          toast.success(t('item.update:form.success'));
        },
        onError: (error) => {
          toast.error(error.message || t('item.update:error'));
          console.error('Item update error:', error);
        },
      },
    );
  };

  const handleFormSubmit = (form: UpdateItemFormType) => {
    if (itemData && isSizeReduced(form)) {
      setSizeChangeWarningDialog({ open: true, pendingForm: form });
    } else {
      onSubmit(form);
    }
  };

  const handleSizeWarningContinue = () => {
    const form = sizeChangeWarningDialog.pendingForm;
    if (!form) return;
    setSizeChangeWarningDialog({ open: false, pendingForm: null });
    onSubmit(form);
  };

  const handleClickCancel = () => {
    navigate({ to: PageDef[PageEnum.ITEMS].path });
  };

  const tabs = [
    {
      label: t('item.update:form.itemImageSection.title'),
      targetId: ItemUpdateSectionId.ITEM_IMAGE_SECTION,
    },
    {
      label: t('item.update:form.itemBaseInfoSection.title'),
      targetId: ItemUpdateSectionId.ITEM_BASE_INFO_SECTION,
    },
    {
      label: t('item.update:form.itemPriceInfoSection.title'),
      targetId: ItemUpdateSectionId.ITEM_PRICE_INFO_SECTION,
    },
    {
      label: t('item.update:form.itemTransportSection.title'),
      targetId: ItemUpdateSectionId.ITEM_TRANSPORT_SECTION,
    },
    ...(isDisplaySupplier
      ? [
          {
            label: t('item.create:form.itemOrderSupplierSection.title'),
            targetId: ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION,
          },
        ]
      : []),
    {
      label: t('item.create:form.itemExpirationSection.title'),
      targetId: ItemUpdateSectionId.ITEM_EXPIRATION_SECTION,
    },
    {
      label: t('item.update:form.itemForeignShipSection.title'),
      targetId: ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION,
    },
    {
      label: t('item.update:form.itemSetSection.title'),
      targetId: ItemUpdateSectionId.ITEM_SET_SECTION,
    },
  ];

  const handleDelete = async () => {
    bulkDeleteItems([deleteConfirmDialog.itemNo], {
      onSuccess: () => {
        setDeleteConfirmDialog({ open: false, message: '', itemNo: '' });
        navigate({ to: PageDef[PageEnum.ITEMS].path }); // Navigate back to items list on success
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(t('item.update:deleteConfirmDialog.errorMessage'));
        }
        setDeleteConfirmDialog((prev) => ({ ...prev, open: false }));
      },
    });
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <FormProvider {...methods}>
      {itemData && <ItemSummarySection itemData={itemData} />}
      <form onSubmit={handleSubmit(handleFormSubmit)} className="max-md:mb-16">
        <div className="mx-6 max-md:mx-0 pt-30 max-md:pt-6 bg-white rounded-2xl">
          <div className="bg-white rounded-2xl shadow-none border-none overflow-visible">
            <div className="px-6 max-md:px-4 w-full pb-4">
              <div className="max-md:-mx-4 max-md:px-4 max-md:overflow-x-auto md:hidden">
                <AnchorTabs
                  className="pt-4 max-md:w-max max-md:whitespace-nowrap"
                  items={tabs}
                  scrollOffset={40}
                />
              </div>
              <div className="max-md:hidden sticky top-0 z-40 bg-white border-b border-gray-100">
                <AnchorTabs className="pt-4 pb-2" items={tabs} scrollOffset={40} />
              </div>
              <Accordion
                type="multiple"
                value={accordionMultiValue}
                onValueChange={(value) => {
                  setAccordionMultiValue(value as ItemUpdateSectionId[]);
                }}
                className="w-full pb-4"
              >
                <div id={ItemUpdateSectionId.ITEM_IMAGE_SECTION}>
                  <ItemImageSection control={control} />
                </div>
                <div id={ItemUpdateSectionId.ITEM_BASE_INFO_SECTION}>
                  {itemData && (
                    <ItemBaseInfoSection
                      control={control}
                      itemNo={itemNo}
                      itemTypeCode={itemData.itemTypeCode}
                      gtinCode={itemData.gtinCode}
                    />
                  )}
                </div>
                <div id={ItemUpdateSectionId.ITEM_PRICE_INFO_SECTION}>
                  <ItemPriceInfoSection control={control} />
                </div>
                <div id={ItemUpdateSectionId.ITEM_TRANSPORT_SECTION}>
                  <ItemTransportSection control={control} />
                </div>
                {isDisplaySupplier && (
                  <div id={ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION}>
                    <ItemOrderSupplierSection control={control} />
                  </div>
                )}
                <div id={ItemUpdateSectionId.ITEM_EXPIRATION_SECTION}>
                  <ItemExpirationSection
                    control={control}
                    onToggleSwitch={handleExpirationSectionToggle}
                  />
                </div>
                <div id={ItemUpdateSectionId.ITEM_FOREIGN_SHIP_SECTION}>
                  <ItemForeignShipSection
                    control={control}
                    onToggleSwitch={handleForeignShipSectionToggle}
                  />
                </div>
                <div id={ItemUpdateSectionId.ITEM_SET_SECTION}>
                  <ItemSetSection control={control} originalSetItems={itemData?.setItems} />
                </div>
              </Accordion>
            </div>

            <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
              <Button
                variant="outline"
                type="button"
                onClick={handleClickCancel}
                className="max-md:w-full"
              >
                {t('item.update:form.cancelButton')}
              </Button>
              <div className="flex gap-2 max-md:flex-col max-md:w-full max-md:gap-3">
                <div className="hidden md:block">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isUpdating}
                    dropdownMenu={
                      <Button
                        variant="ghost"
                        className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                        onClick={() => {
                          setDeleteConfirmDialog({
                            open: true,
                            message: t('item.update:deleteConfirmDialog.message', {
                              itemNo: itemData?.itemNo,
                            }),
                            itemNo: itemData?.itemNo || '',
                          });
                        }}
                      >
                        <span className="ml-2">{t('item.update:form.deleteButton')}</span>
                      </Button>
                    }
                  >
                    {t('item.update:form.submitButton')}
                  </Button>
                </div>
                <div className="md:hidden">
                  <Button type="submit" size="lg" disabled={isUpdating} className="max-md:w-full">
                    {t('item.update:form.submitButton')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="max-md:w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                    onClick={() => {
                      setDeleteConfirmDialog({
                        open: true,
                        message: t('item.update:deleteConfirmDialog.message', {
                          itemNo: itemData?.itemNo,
                        }),
                        itemNo: itemData?.itemNo || '',
                      });
                    }}
                  >
                    {t('item.update:form.deleteButton')}
                  </Button>
                </div>
              </div>
            </FeatureCardFooter>
          </div>
        </div>
      </form>
      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={() =>
            setDeleteConfirmDialog({
              open: false,
              message: '',
              itemNo: '',
            })
          }
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('item.update:deleteConfirmDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">{deleteConfirmDialog.message}</p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setDeleteConfirmDialog({ open: false, message: '', itemNo: '' })}
                >
                  {t('item.update:deleteConfirmDialog.cancelButton')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting
                    ? t('common:deleting')
                    : t('item.update:deleteConfirmDialog.confirmButton')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      {sizeChangeWarningDialog.open && (
        <Dialog
          open={sizeChangeWarningDialog.open}
          onOpenChange={(open) =>
            !open && setSizeChangeWarningDialog({ open: false, pendingForm: null })
          }
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-yellow-500" />
            </div>
            <DialogTitle>{t('item.update:sizeChangeWarningDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">
              {t('item.update:sizeChangeWarningDialog.message')}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setSizeChangeWarningDialog({ open: false, pendingForm: null })}
                >
                  {t('item.update:sizeChangeWarningDialog.cancelButton')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="default"
                  onClick={handleSizeWarningContinue}
                  disabled={isUpdating}
                >
                  {isUpdating
                    ? t('common:saving')
                    : t('item.update:sizeChangeWarningDialog.continueButton')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </FormProvider>
  );
};
