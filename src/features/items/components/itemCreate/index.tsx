import { yupResolver } from '@hookform/resolvers/yup';
import { Accordion, AnchorTabs, Button, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import React, { useEffect, useMemo } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { ITEM_GROUP_CODE, ITEM_TYPE_CODE } from '../../../../shared/constants/const';
import { COMPANY_CODE_TO_DISPLAY_SUPPLIER } from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import { useAuthStore } from '../../../auth/store';
import { type CreateItemFormType, createItemSchema } from '../../form';
import { useItemMutations } from '../../hooks';
import ItemBaseInfoSection from './ItemBaseInfoSection';
import ItemExpirationSection from './ItemExpirationSection';
import ItemForeignShipSection from './ItemForeignShipSection';
import ItemImageSection from './ItemImageSection';
import ItemOrderSupplierSection from './ItemOrderSupplierSection';
import ItemPriceInfoSection from './ItemPriceInfoSection';
import ItemSetSection from './ItemSetSection';
import ItemTransportSection from './ItemTransportSection';

export enum ItemCreateSectionId {
  ITEM_IMAGE_SECTION = 'item-image-section',
  ITEM_BASE_INFO_SECTION = 'item-base-info-section',
  ITEM_PRICE_INFO_SECTION = 'item-price-info-section',
  ITEM_TRANSPORT_SECTION = 'item-transport-section',
  ITEM_ORDER_SUPPLIER_SECTION = 'item-order-supplier-section',
  ITEM_EXPIRATION_SECTION = 'item-expiration-section',
  ITEM_FOREIGN_SHIP_SECTION = 'item-foreign-ship-section',
  ITEM_SET_SECTION = 'item-set-section',
}

export const ItemCreate: React.FC = () => {
  const companyCode = useAuthStore((state) => state.companyCode);
  const isDisplaySupplier = companyCode === COMPANY_CODE_TO_DISPLAY_SUPPLIER;

  const [accordionMultiValue, setAccordionMultiValue] = React.useState<ItemCreateSectionId[]>(
    () => [
      ItemCreateSectionId.ITEM_IMAGE_SECTION,
      ItemCreateSectionId.ITEM_BASE_INFO_SECTION,
      ItemCreateSectionId.ITEM_PRICE_INFO_SECTION,
      ItemCreateSectionId.ITEM_TRANSPORT_SECTION,
      ...(isDisplaySupplier ? [ItemCreateSectionId.ITEM_ORDER_SUPPLIER_SECTION] : []),
    ],
  );

  const navigate = useNavigate();
  const resolver = useMemo(
    () => yupResolver(createItemSchema(t)) as unknown as Resolver<CreateItemFormType>,
    [],
  );
  const { control, handleSubmit } = useForm<CreateItemFormType>({
    resolver,
    defaultValues: {
      itemTypeCode: ITEM_TYPE_CODE.ITEM,
      itemGroupCode: ITEM_GROUP_CODE.HOBBY,
      idManageFlag: false,
      caseShippingFlag: false,
      itemName: '',
      itemNo: '',
      checkDateExpirationFlag: false,
      foreignItemFlag: false,
      setItemFlag: false,
      setItems: [],
      supplierCode: '',
      qtyPOPoint: undefined,
      qtyPOLot: undefined,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (
      isDisplaySupplier &&
      !accordionMultiValue.includes(ItemCreateSectionId.ITEM_ORDER_SUPPLIER_SECTION)
    ) {
      setAccordionMultiValue((prev) => [...prev, ItemCreateSectionId.ITEM_ORDER_SUPPLIER_SECTION]);
    }
  }, [isDisplaySupplier, accordionMultiValue]);

  const handleSetSectionToggle = (checked: boolean) => {
    if (checked) {
      if (!accordionMultiValue.includes(ItemCreateSectionId.ITEM_SET_SECTION)) {
        setAccordionMultiValue((prev) => [...prev, ItemCreateSectionId.ITEM_SET_SECTION]);
      }
    } else {
      setAccordionMultiValue((prev) =>
        prev.filter((value) => value !== ItemCreateSectionId.ITEM_SET_SECTION),
      );
    }
  };

  const handleForeignShipSectionToggle = (checked: boolean) => {
    if (checked) {
      if (!accordionMultiValue.includes(ItemCreateSectionId.ITEM_FOREIGN_SHIP_SECTION)) {
        setAccordionMultiValue((prev) => [...prev, ItemCreateSectionId.ITEM_FOREIGN_SHIP_SECTION]);
      }
    } else {
      setAccordionMultiValue((prev) =>
        prev.filter((value) => value !== ItemCreateSectionId.ITEM_FOREIGN_SHIP_SECTION),
      );
    }
  };
  const handleExpirationSectionToggle = (checked: boolean) => {
    if (checked) {
      if (!accordionMultiValue.includes(ItemCreateSectionId.ITEM_EXPIRATION_SECTION)) {
        setAccordionMultiValue((prev) => [...prev, ItemCreateSectionId.ITEM_EXPIRATION_SECTION]);
      }
    } else {
      setAccordionMultiValue((prev) =>
        prev.filter((value) => value !== ItemCreateSectionId.ITEM_EXPIRATION_SECTION),
      );
    }
  };
  const { createItem, isCreating } = useItemMutations();

  const onSubmit = async (data: CreateItemFormType) => {
    createItem(data, {
      onSuccess: () => {
        navigate({ to: '..' }); // Navigate back to items list on success
        toast.success(t('item.create:form.success'));
      },
      onError: (error) => {
        toast.error(error.message || t('item.create:error'));
        console.error('Item creation error:', error);
      },
    });
  };

  const handleClickCancel = () => {
    navigate({ to: '..' });
  };

  const tabs = [
    {
      label: t('item.create:form.itemImageSection.title'),
      targetId: ItemCreateSectionId.ITEM_IMAGE_SECTION,
    },
    {
      label: t('item.create:form.itemBaseInfoSection.title'),
      targetId: ItemCreateSectionId.ITEM_BASE_INFO_SECTION,
    },
    {
      label: t('item.create:form.itemPriceInfoSection.title'),
      targetId: ItemCreateSectionId.ITEM_PRICE_INFO_SECTION,
    },
    {
      label: t('item.create:form.itemTransportSection.title'),
      targetId: ItemCreateSectionId.ITEM_TRANSPORT_SECTION,
    },
    ...(isDisplaySupplier
      ? [
          {
            label: t('item.create:form.itemOrderSupplierSection.title'),
            targetId: ItemCreateSectionId.ITEM_ORDER_SUPPLIER_SECTION,
          },
        ]
      : []),
    {
      label: t('item.create:form.itemForeignShipSection.title'),
      targetId: ItemCreateSectionId.ITEM_FOREIGN_SHIP_SECTION,
    },
    {
      label: t('item.create:form.itemSetSection.title'),
      targetId: ItemCreateSectionId.ITEM_SET_SECTION,
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
      <div className="bg-white rounded-2xl mx-6 max-md:mx-0 shadow-none border-none">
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
              setAccordionMultiValue(value as ItemCreateSectionId[]);
            }}
            className="w-full pb-4"
          >
            <div id={ItemCreateSectionId.ITEM_IMAGE_SECTION}>
              <ItemImageSection control={control} />
            </div>
            <div id={ItemCreateSectionId.ITEM_BASE_INFO_SECTION}>
              <ItemBaseInfoSection control={control} />
            </div>
            <div id={ItemCreateSectionId.ITEM_PRICE_INFO_SECTION}>
              <ItemPriceInfoSection control={control} />
            </div>
            <div id={ItemCreateSectionId.ITEM_TRANSPORT_SECTION}>
              <ItemTransportSection control={control} />
            </div>
            {isDisplaySupplier && (
              <div id={ItemCreateSectionId.ITEM_ORDER_SUPPLIER_SECTION}>
                <ItemOrderSupplierSection control={control} />
              </div>
            )}
            <div id={ItemCreateSectionId.ITEM_EXPIRATION_SECTION}>
              <ItemExpirationSection
                control={control}
                onToggleSwitch={handleExpirationSectionToggle}
              />
            </div>
            <div id={ItemCreateSectionId.ITEM_FOREIGN_SHIP_SECTION}>
              <ItemForeignShipSection
                control={control}
                onToggleSwitch={handleForeignShipSectionToggle}
              />
            </div>
            <div id={ItemCreateSectionId.ITEM_SET_SECTION}>
              <ItemSetSection control={control} onToggleSwitch={handleSetSectionToggle} />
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
            {t('item.create:form.cancelButton')}
          </Button>
          <Button type="submit" size="lg" disabled={isCreating} className="max-md:w-full">
            {t('item.create:form.submitButton')}
          </Button>
        </FeatureCardFooter>
      </div>
    </form>
  );
};
