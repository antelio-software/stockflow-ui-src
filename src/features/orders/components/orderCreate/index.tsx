import { yupResolver } from '@hookform/resolvers/yup';
import { Accordion, AnchorTabs, Button, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import React, { useCallback, useRef } from 'react';
import { type Resolver, useForm, useWatch } from 'react-hook-form';

import { ORDER_TRANSPORTER_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { COD_PAYMENT_METHOD_NAMES, JP_PREFECTURES } from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import {
  useDelivSlipIssueMethods,
  usePaymentMethods,
  useTransporterCodesB2C,
} from '../../../../shared/systemMasters/hooks';
import {
  getDelivSlipIssueMethodAllowedCodes,
  normalizeDelivSlipIssueMethodCode,
} from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { getErrorIdFromApiError, isApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import { useAllShops } from '../../../settings/shops/hooks';
import type { CreateOrderFormType } from '../../form/order-create-form';
import { createOrderSchema, defaultCreateOrderFormValues } from '../../form/order-create-form';
import { useCreateOrderMutation } from '../../hooks';
import type { ItemDetailMap } from '../types';
import OrderBasicInfoSection from './OrderCreateBasicInfoSection';
import OrderCustomerSection from './OrderCreateCustomerSection';
import OrderItemsSection from './OrderCreateItemsSection';
import OrderReceiptSection from './OrderCreateReceiptSection';
import OrderShippingSection from './OrderCreateShippingSection';

export enum OrderCreateSectionId {
  BASIC_INFO = 'order-basic-info',
  ORDER_ITEMS = 'order-items',
  RECEIPT = 'order-receipt',
  CUSTOMER = 'order-customer',
  SHIPPING = 'order-shipping',
}

export const OrderCreate: React.FC = () => {
  const [accordionValues, setAccordionValues] = React.useState<OrderCreateSectionId[]>([
    OrderCreateSectionId.BASIC_INFO,
    OrderCreateSectionId.ORDER_ITEMS,
    OrderCreateSectionId.CUSTOMER,
    OrderCreateSectionId.SHIPPING,
  ]);
  const [zipErrorDialog, setZipErrorDialog] = React.useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });
  const [duplicateOrderNoDialogOpen, setDuplicateOrderNoDialogOpen] = React.useState(false);
  const [caseShippingErrorDialogOpen, setCaseShippingErrorDialogOpen] = React.useState(false);
  const itemDetailMapRef = useRef<ItemDetailMap>({});
  const handleItemDetailMapChange = useCallback((map: ItemDetailMap) => {
    itemDetailMapRef.current = map;
  }, []);

  const navigate = useNavigate();
  const { createOrder, isCreatingOrder } = useCreateOrderMutation();

  const { shops, isLoading: isLoadingShops } = useAllShops();

  const isSubmitting = isCreatingOrder;
  const { paymentMethods } = usePaymentMethods();
  const { transporterCodesB2C } = useTransporterCodesB2C();
  const transporterCodes = React.useMemo(
    () => transporterCodesB2C.map((tc) => tc.code),
    [transporterCodesB2C],
  );
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();
  const delivSlipIssueMethodCodes = React.useMemo(
    () => getDelivSlipIssueMethodAllowedCodes(delivSlipIssueMethods),
    [delivSlipIssueMethods],
  );

  const { control, handleSubmit, setValue, getValues, reset, setError, clearErrors } =
    useForm<CreateOrderFormType>({
      resolver: yupResolver(
        createOrderSchema(t, transporterCodes, delivSlipIssueMethodCodes),
      ) as unknown as Resolver<CreateOrderFormType>,
      defaultValues: defaultCreateOrderFormValues,
      mode: 'onSubmit',
    });
  const selectedCustShopCode = useWatch({ control, name: 'custShopCode' });
  const selectedShopDelivSlipIssueMethodCode = React.useMemo(() => {
    if (!selectedCustShopCode) {
      return undefined;
    }

    const selectedShop = shops.find((shop) => shop.custShopCode === selectedCustShopCode);
    return normalizeDelivSlipIssueMethodCode(
      selectedShop?.delivSlipIssueMethodCode,
      delivSlipIssueMethods,
    );
  }, [selectedCustShopCode, shops, delivSlipIssueMethods]);

  React.useEffect(() => {
    if (!selectedCustShopCode) {
      setValue('delivSlipIssueMethodCode', undefined, { shouldDirty: false });
      return;
    }
    setValue('delivSlipIssueMethodCode', selectedShopDelivSlipIssueMethodCode, {
      shouldDirty: false,
    });
  }, [selectedCustShopCode, selectedShopDelivSlipIssueMethodCode, setValue]);

  const containsAnyPrefecture = (address: string | undefined): boolean => {
    const addr = address?.trim();
    if (!addr) return false;
    return JP_PREFECTURES.some((pref) => addr.includes(pref));
  };

  const validatePrefectureNotInAddress1 = (formData: CreateOrderFormType): boolean => {
    if (formData.toOverseas) return true;
    let hasError = false;

    if (containsAnyPrefecture(formData.shippingAddress1)) {
      setError('shippingAddress1', {
        type: 'manual',
        message: t(
          'order.update:form.customerSection.shippingPrefNameAddress1.validation.prefectureInOneOnly',
        ),
      });
      hasError = true;
    }

    if (containsAnyPrefecture(formData.orderAddress1)) {
      setError('orderAddress1', {
        type: 'manual',
        message: t(
          'order.update:form.customerSection.orderPrefNameAddress1.validation.prefectureInOneOnly',
        ),
      });
      hasError = true;
    }

    return !hasError;
  };

  const validateZipCodes = async (formData: CreateOrderFormType): Promise<boolean> => {
    if (formData.toOverseas) return true;

    clearErrors('shippingZipCode');
    const paymentMethodName =
      paymentMethods.find((pm) => pm.code === formData.paymentMethodCode)?.name ?? '';
    const isCod = COD_PAYMENT_METHOD_NAMES.some((name) => paymentMethodName.includes(name));
    const isSagawa = formData.transporterCode === ORDER_TRANSPORTER_CODE.SAGAWA_HIKYAKU;

    const getZipErrorDialogMessage = (err: unknown) => {
      const errorId = getErrorIdFromApiError(err);
      if (errorId === 'MASTER_002') {
        return t('order.create:form.zipErrorDialog.messageCodNotSupported');
      }
      if (isApiError(err) && err.status === 404) {
        return t('order.create:form.zipErrorDialog.messageNotFound');
      }
      return t('order.create:form.zipErrorDialog.messageNotFound');
    };

    const shippingZip = formData.shippingZipCode?.replace(/-/g, '').trim();
    if (shippingZip?.length === 7) {
      try {
        await SearchUtil.searchAddressByZipCode({
          zipCode: shippingZip,
          isCod,
          isSagawa,
        });
      } catch (err) {
        setZipErrorDialog({ open: true, message: getZipErrorDialogMessage(err) });
        return false;
      }
    }

    return true;
  };

  const validateCaseShipping = (formData: CreateOrderFormType): boolean => {
    if (formData.transporterCode !== ORDER_TRANSPORTER_CODE.OMAKASE_CASE_SHIPPING) return true;
    const map = itemDetailMapRef.current;
    const hasViolation = formData.ecOrderItems.some((item) => {
      const detail = map[item.ecItemNo];
      return detail?.caseShippingFlag && typeof item.qtyOrder === 'number' && item.qtyOrder >= 2;
    });
    if (hasViolation) {
      setCaseShippingErrorDialogOpen(true);
      return false;
    }
    return true;
  };

  const validateAmtTotalNotNegative = (formData: CreateOrderFormType): boolean => {
    const purchaseTotal = formData.ecOrderItems.reduce((sum, item) => {
      const unitPrice =
        typeof item.unitPrice === 'number' ? item.unitPrice : Number(item.unitPrice ?? 0);
      const qtyOrder =
        typeof item.qtyOrder === 'number' ? item.qtyOrder : Number(item.qtyOrder ?? 0);
      const normalizedUnitPrice = Number.isFinite(unitPrice) ? unitPrice : 0;
      const normalizedQtyOrder = Number.isFinite(qtyOrder) ? qtyOrder : 0;
      return sum + normalizedUnitPrice * normalizedQtyOrder;
    }, 0);
    const pointUsing =
      typeof formData.amtPointUsing === 'number'
        ? formData.amtPointUsing
        : Number(formData.amtPointUsing ?? 0);
    const discount =
      typeof formData.amtDiscount === 'number'
        ? formData.amtDiscount
        : Number(formData.amtDiscount ?? 0);
    const total =
      purchaseTotal -
      (Number.isFinite(pointUsing) ? pointUsing : 0) -
      (Number.isFinite(discount) ? discount : 0);
    if (total >= 0) {
      return true;
    }
    toast.error('Enter a total amount of 0 or more.');
    return false;
  };

  const onSubmit = async (formData: CreateOrderFormType) => {
    if (!validateCaseShipping(formData)) {
      return;
    }
    if (!validatePrefectureNotInAddress1(formData)) {
      return;
    }
    if (!(await validateZipCodes(formData))) {
      return;
    }
    if (!validateAmtTotalNotNegative(formData)) {
      return;
    }
    try {
      await createOrder(formData);
      toast.success(t('order.create:form.success'));
      reset();
      navigate({ to: PageDef[PageEnum.ORDERS].path });
    } catch (error) {
      if (
        isApiError(error) &&
        error.status === 409 &&
        getErrorIdFromApiError(error) === 'EC_ORDER_001'
      ) {
        setDuplicateOrderNoDialogOpen(true);
        return;
      }
      if (isApiError(error) && error.errors && error.errors.length > 0) {
        const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
        toast.error(detailedMessage);
      }
    }
  };

  const handleCopyToOrderer = () => {
    const current = getValues();
    setValue('orderName', current.shippingName, { shouldDirty: true });
    setValue('orderNamePhonetic', current.shippingNamePhonetic, { shouldDirty: true });
    setValue('orderZipCode', current.shippingZipCode, { shouldDirty: true });
    setValue('orderPrefName', current.shippingPrefName, { shouldDirty: true });
    setValue('orderAddress1', current.shippingAddress1, { shouldDirty: true });
    setValue('orderAddress2', current.shippingAddress2, { shouldDirty: true });
    setValue('orderAddress3', current.shippingAddress3, { shouldDirty: true });
    setValue('orderPhone', current.shippingPhone, { shouldDirty: true });
    setValue('orderFax', current.shippingFax, { shouldDirty: true });
    setValue('orderEMail', '', { shouldDirty: true });
    setValue('orderCompanyName', current.shippingCompanyName, { shouldDirty: true });
  };

  const allTabs = [
    {
      label: t('order.create:form.basicInfoSection.title'),
      targetId: OrderCreateSectionId.BASIC_INFO,
    },
    {
      label: t('order.create:form.orderItemsSection.title'),
      targetId: OrderCreateSectionId.ORDER_ITEMS,
    },
    {
      label: t('order.create:form.receiptSection.title'),
      targetId: OrderCreateSectionId.RECEIPT,
    },
    {
      label: t('order.create:form.customerSection.title'),
      targetId: OrderCreateSectionId.CUSTOMER,
    },
    {
      label: t('order.create:form.shippingSection.title'),
      targetId: OrderCreateSectionId.SHIPPING,
    },
  ];
  const tabs = allTabs;

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.ORDERS].path });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-white rounded-2xl mx-6 shadow-none border border-gray-100 max-md:mx-0">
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
            value={accordionValues}
            onValueChange={(values) => setAccordionValues(values as OrderCreateSectionId[])}
            className="w-full pb-4"
          >
            <div id={OrderCreateSectionId.BASIC_INFO}>
              <OrderBasicInfoSection control={control} shops={shops} isLoading={isLoadingShops} />
            </div>
            <div id={OrderCreateSectionId.ORDER_ITEMS}>
              <OrderItemsSection
                control={control}
                onItemDetailMapChange={handleItemDetailMapChange}
              />
            </div>
            <div id={OrderCreateSectionId.RECEIPT}>
              <OrderReceiptSection control={control} />
            </div>
            <div id={OrderCreateSectionId.CUSTOMER}>
              <OrderCustomerSection
                setValue={setValue}
                control={control}
                onCopyToOrderer={handleCopyToOrderer}
                setError={setError}
                clearErrors={clearErrors}
              />
            </div>
            <div id={OrderCreateSectionId.SHIPPING}>
              <OrderShippingSection control={control} setValue={setValue} />
            </div>
          </Accordion>
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
          <Button variant="outline" type="button" onClick={handleCancel} className="max-md:w-full">
            {t('common:cancel')}
          </Button>
          <Button type="submit" size="lg" disabled={isSubmitting} className="max-md:w-full">
            {t('order.create:form.submit')}
          </Button>
        </FeatureCardFooter>
      </div>

      <ConfirmDialog
        open={zipErrorDialog.open}
        onOpenChange={(open) => setZipErrorDialog((prev) => ({ ...prev, open }))}
        title={t('order.create:form.zipErrorDialog.title')}
        message={zipErrorDialog.message}
        confirmText={t('order.create:form.zipErrorDialog.okButton')}
        cancelText=""
        onConfirm={() => {}}
        singleButton
        variant="neutral"
      />

      <ConfirmDialog
        open={duplicateOrderNoDialogOpen}
        onOpenChange={(open) => setDuplicateOrderNoDialogOpen(open)}
        title={t('order.create:form.duplicateOrderNoDialog.title')}
        message={t('order.create:form.duplicateOrderNoDialog.message')}
        confirmText={t('order.create:form.duplicateOrderNoDialog.okButton')}
        cancelText=""
        onConfirm={() => {}}
        singleButton
        variant="neutral"
      />

      <ConfirmDialog
        open={caseShippingErrorDialogOpen}
        onOpenChange={(open) => setCaseShippingErrorDialogOpen(open)}
        title={t('order.create:form.caseShippingErrorDialog.title')}
        message={t('order.create:form.caseShippingErrorDialog.message')}
        confirmText={t('order.create:form.caseShippingErrorDialog.okButton')}
        cancelText=""
        onConfirm={() => {}}
        singleButton
        variant="neutral"
      />
    </form>
  );
};

export default OrderCreate;
