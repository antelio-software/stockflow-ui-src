import { yupResolver } from '@hookform/resolvers/yup';
import { Accordion, AnchorTabs, Button, toast } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { ORDER_TRANSPORTER_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import {
  ALLIANCE_NO_HIDE_COD_WRAPPING_RECEIPT,
  COD_PAYMENT_METHOD_NAMES,
  JP_PREFECTURES,
} from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import {
  useDelivSlipIssueMethods,
  usePaymentMethods,
} from '../../../../shared/systemMasters/hooks';
import {
  getDelivSlipIssueMethodAllowedCodes,
  normalizeDelivSlipIssueMethodCode,
} from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { getErrorIdFromApiError, isApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import { useAuthStore } from '../../../auth/store';
import { useAllShops } from '../../../settings/shops/hooks';
import {
  convertOrderDetailToForm,
  convertUpdateOrderFormToDto,
} from '../../dtos/ec-order-update-dto';
import type { UpdateOrderFormType, UpdateOrderItemFormType } from '../../form/order-update-form';
import { defaultUpdateOrderFormValues, updateOrderSchema } from '../../form/order-update-form';
import {
  useDeleteOrderDetailMutation,
  useOrderDetailQuery,
  useOrderMutation,
  useUpdateOrderMutation,
} from '../../hooks';
import { canEditOrder } from '../../utils/orderEditability';
import type { ItemDetailMap } from '../types';
import OrderUpdateBasicInfoSection from './OrderUpdateBasicInfoSection';
import OrderUpdateCustomerSection from './OrderUpdateCustomerSection';
import OrderUpdateFreeSection from './OrderUpdateFreeSection';
import OrderUpdateItemsSection from './OrderUpdateItemsSection';
import OrderUpdateReceiptSection from './OrderUpdateReceiptSection';
import OrderUpdateShippingSection from './OrderUpdateShippingSection';
import OrderUpdateWaitSection from './OrderUpdateWaitSection';

const hasQtyOrItemChangesAffectingAmount = (items: UpdateOrderItemFormType[]): boolean =>
  items.some(
    (item) =>
      item.isNew === true || Number(item.qtyOrder ?? 0) !== Number(item.originalQtyOrder ?? 0),
  );

export enum OrderUpdateSectionId {
  BASIC_INFO = 'order-basic-info',
  ORDER_ITEMS = 'order-items',
  RECEIPT = 'order-receipt',
  CUSTOMER = 'order-customer',
  SHIPPING = 'order-shipping',
  ORDER_WAIT = 'order-wait',
  FREE = 'order-free',
}

const allTabs = [
  {
    label: t('order.update:basicInfoSection.title'),
    targetId: OrderUpdateSectionId.BASIC_INFO,
  },
  {
    label: t('order.update:form.updateOrderItemsSection.title'),
    targetId: OrderUpdateSectionId.ORDER_ITEMS,
  },
  {
    label: t('order.update:form.receiptSection.title'),
    targetId: OrderUpdateSectionId.RECEIPT,
  },
  {
    label: t('order.update:form.customerSection.title'),
    targetId: OrderUpdateSectionId.CUSTOMER,
  },
  {
    label: t('order.update:form.shippingSection.deliveryInfo.title'),
    targetId: OrderUpdateSectionId.SHIPPING,
  },
  {
    label: t('order.update:form.waitSection.title'),
    targetId: OrderUpdateSectionId.ORDER_WAIT,
  },
  {
    label: t('order.update:form.freeSection.title'),
    targetId: OrderUpdateSectionId.FREE,
  },
];

export const OrderUpdate: React.FC = () => {
  const [accordionValues, setAccordionValues] = useState<string[]>([
    OrderUpdateSectionId.ORDER_ITEMS,
    OrderUpdateSectionId.CUSTOMER,
    OrderUpdateSectionId.SHIPPING,
    OrderUpdateSectionId.FREE,
  ]);
  const [isLoadedOrderDetail, setIsLoadedOrderDetail] = useState(false);
  const [amountChangeConfirmDialogOpen, setAmountChangeConfirmDialogOpen] = useState(false);
  const [deleteConfirmDialogOpen, setDeleteConfirmDialogOpen] = useState(false);
  const [zipErrorDialog, setZipErrorDialog] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });
  const [caseShippingErrorDialogOpen, setCaseShippingErrorDialogOpen] = useState(false);
  const [zeroItemsErrorDialogOpen, setZeroItemsErrorDialogOpen] = useState(false);
  const itemDetailMapRef = useRef<ItemDetailMap>({});
  const handleItemDetailMapChange = useCallback((map: ItemDetailMap) => {
    itemDetailMapRef.current = map;
  }, []);

  const tabs = allTabs;

  const { custShopCode, orderNo } = useParams({ strict: false }) as {
    custShopCode: string;
    orderNo: string;
  };

  const navigate = useNavigate();
  const allianceNo = useAuthStore((state) => state.allianceNo);
  const companyCode = useAuthStore((state) => state.companyCode);
  const { shops } = useAllShops();
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();
  const { paymentMethods } = usePaymentMethods();
  const delivSlipIssueMethodCodes = useMemo(
    () => getDelivSlipIssueMethodAllowedCodes(delivSlipIssueMethods),
    [delivSlipIssueMethods],
  );
  const shop = shops.find((s) => s.custShopCode === custShopCode);
  const selectedShopDelivSlipIssueMethodCode = useMemo(
    () => normalizeDelivSlipIssueMethodCode(shop?.delivSlipIssueMethodCode, delivSlipIssueMethods),
    [shop?.delivSlipIssueMethodCode, delivSlipIssueMethods],
  );

  const { updateOrder } = useUpdateOrderMutation();
  const { deleteOrderDetail } = useDeleteOrderDetailMutation();
  const { bulkDeleteOrders, isDeleting } = useOrderMutation();
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  const {
    data: orderDetail,
    isLoading: isLoadingOrder,
    error: orderError,
  } = useOrderDetailQuery(orderNo, custShopCode);

  const { control, handleSubmit, setValue, getValues, reset, setError, clearErrors } =
    useForm<UpdateOrderFormType>({
      resolver: yupResolver(
        updateOrderSchema(t, delivSlipIssueMethodCodes),
      ) as unknown as Resolver<UpdateOrderFormType>,
      defaultValues: defaultUpdateOrderFormValues,
      mode: 'onSubmit',
    });

  useEffect(() => {
    setIsLoadedOrderDetail(false);
    reset(defaultUpdateOrderFormValues);
  }, [reset]);

  useEffect(() => {
    if (orderDetail && !isLoadedOrderDetail) {
      const formData = convertOrderDetailToForm(orderDetail);
      reset(formData);

      const initialAccordionValues: string[] = [
        OrderUpdateSectionId.ORDER_ITEMS,
        OrderUpdateSectionId.CUSTOMER,
        OrderUpdateSectionId.SHIPPING,
        OrderUpdateSectionId.FREE,
        ...Array.from(
          { length: Math.min(formData.updateOrderItems?.length ?? 0, 5) },
          (_, i) => `order-item-${i}`,
        ),
      ];
      if (orderDetail.isIssueReceipt) {
        initialAccordionValues.push(OrderUpdateSectionId.RECEIPT);
      }
      if (orderDetail.waitForConfirmFlag) {
        initialAccordionValues.push(OrderUpdateSectionId.ORDER_WAIT);
      }
      setAccordionValues(initialAccordionValues);
      setIsLoadedOrderDetail(true);
    }
  }, [orderDetail, reset, isLoadedOrderDetail]);

  useEffect(() => {
    if (!isLoadedOrderDetail || !selectedShopDelivSlipIssueMethodCode) {
      return;
    }
    const currentDelivSlipIssueMethodCode = getValues('delivSlipIssueMethodCode');
    if (!currentDelivSlipIssueMethodCode) {
      setValue('delivSlipIssueMethodCode', selectedShopDelivSlipIssueMethodCode, {
        shouldDirty: false,
      });
    }
  }, [getValues, isLoadedOrderDetail, selectedShopDelivSlipIssueMethodCode, setValue]);

  const executeUpdate = async (formData: UpdateOrderFormType) => {
    setIsSavingOrder(true);
    try {
      const requestBody = convertUpdateOrderFormToDto(formData, { orderNo, custShopCode });
      await updateOrder(requestBody);

      const keptEcIds = new Set(
        formData.updateOrderItems
          .filter((item) => !item.isNew && item.ecIdNo)
          .map((item) => item.ecIdNo),
      );
      const detailEcIdsToDelete = (orderDetail?.details ?? [])
        .map((d) => d.ecId)
        .filter((id): id is string => Boolean(id) && !keptEcIds.has(id));

      const deleteResults = await Promise.allSettled(
        detailEcIdsToDelete.map((ecId) => deleteOrderDetail(ecId)),
      );
      const deleteErrorMessages = deleteResults.flatMap((result) => {
        if (result.status === 'fulfilled') {
          return [];
        }
        const reason = result.reason;
        if (isApiError(reason) && reason.errors && reason.errors.length > 0) {
          return reason.errors.map((e) => e.error.message);
        }
        return [t('order.update:form.updateOrderItemsSection.deleteDetail.error')];
      });
      if (deleteErrorMessages.length > 0) {
        toast.error(Array.from(new Set(deleteErrorMessages)).join('\n'));
        return;
      }

      toast.success(t('order.update:form.success'));
      setAmountChangeConfirmDialogOpen(false);
      navigate({ to: PageDef[PageEnum.ORDERS].path });
    } catch (error) {
      if (isApiError(error) && error.errors && error.errors.length > 0) {
        const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
        toast.error(detailedMessage);
        return;
      }
      toast.error(t('order.update:form.error.default'));
    } finally {
      setIsSavingOrder(false);
    }
  };

  const containsAnyPrefecture = (address: string | undefined): boolean => {
    const addr = address?.trim();
    if (!addr) return false;
    return JP_PREFECTURES.some((pref) => addr.includes(pref));
  };

  const validatePrefectureNotInAddress1 = (formData: UpdateOrderFormType): boolean => {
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

  const validateZipCodes = async (formData: UpdateOrderFormType): Promise<boolean> => {
    if (formData.toOverseas) return true;

    clearErrors('shippingZipCode');
    const paymentMethodName =
      paymentMethods.find((pm) => pm.code === formData.paymentMethodCode)?.name ?? '';
    const isCod = COD_PAYMENT_METHOD_NAMES.some((name) => paymentMethodName.includes(name));
    const isSagawa = formData.transporterCode === ORDER_TRANSPORTER_CODE.SAGAWA_HIKYAKU;

    const getZipErrorDialogMessage = (err: unknown) => {
      const errorId = getErrorIdFromApiError(err);
      if (errorId === 'MASTER_002') {
        return t('order.update:form.zipErrorDialog.messageCodNotSupported');
      }
      if (isApiError(err) && err.status === 404) {
        return t('order.update:form.zipErrorDialog.messageNotFound');
      }
      return t('order.update:form.zipErrorDialog.messageNotFound');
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

  const validateCaseShipping = (formData: UpdateOrderFormType): boolean => {
    if (formData.transporterCode !== ORDER_TRANSPORTER_CODE.OMAKASE_CASE_SHIPPING) return true;
    const map = itemDetailMapRef.current;
    const hasViolation = formData.updateOrderItems.some((item) => {
      const detail = map[item.itemNo];
      return detail?.caseShippingFlag && typeof item.qtyOrder === 'number' && item.qtyOrder >= 2;
    });
    if (hasViolation) {
      setCaseShippingErrorDialogOpen(true);
      return false;
    }
    return true;
  };

  const validateHasAtLeastOneItem = (formData: UpdateOrderFormType): boolean => {
    if (formData.updateOrderItems.length > 0) return true;
    setZeroItemsErrorDialogOpen(true);
    return false;
  };

  const validateAmtTotalNotNegative = (formData: UpdateOrderFormType): boolean => {
    if (formData.amtTotal >= 0) {
      return true;
    }
    toast.error('Enter a total amount of 0 or more.');
    return false;
  };

  const onSubmit = async (formData: UpdateOrderFormType) => {
    if (!canEditOrder(orderDetail?.orderStateCode, orderDetail?.custOrderStateCode)) {
      return;
    }
    if (!validateCaseShipping(formData)) {
      return;
    }
    if (!validatePrefectureNotInAddress1(formData)) {
      return;
    }
    if (!(await validateZipCodes(formData))) {
      return;
    }
    if (!validateHasAtLeastOneItem(formData)) {
      return;
    }
    if (!validateAmtTotalNotNegative(formData)) {
      return;
    }
    if (hasQtyOrItemChangesAffectingAmount(formData.updateOrderItems)) {
      setAmountChangeConfirmDialogOpen(true);
      return;
    }
    await executeUpdate(formData);
  };

  const handleAmountChangeConfirm = async () => {
    const formData = getValues();
    if (!validateCaseShipping(formData)) return;
    if (!validatePrefectureNotInAddress1(formData)) return;
    if (!(await validateZipCodes(formData))) return;
    if (!validateHasAtLeastOneItem(formData)) return;
    if (!validateAmtTotalNotNegative(formData)) return;
    await executeUpdate(formData);
  };

  const handleReceiptSectionToggle = (checked: boolean) => {
    if (checked) {
      if (!accordionValues.includes(OrderUpdateSectionId.RECEIPT)) {
        setAccordionValues((prev) => [...prev, OrderUpdateSectionId.RECEIPT]);
      }
    } else {
      setAccordionValues((prev) => prev.filter((value) => value !== OrderUpdateSectionId.RECEIPT));
    }
  };

  const handleWaitSectionToggle = (checked: boolean) => {
    if (!canEditOrder(orderDetail?.orderStateCode, orderDetail?.custOrderStateCode)) return;
    if (checked) {
      if (!accordionValues.includes(OrderUpdateSectionId.ORDER_WAIT)) {
        setAccordionValues((prev) => [...prev, OrderUpdateSectionId.ORDER_WAIT]);
      }
    } else {
      setAccordionValues((prev) =>
        prev.filter((value) => value !== OrderUpdateSectionId.ORDER_WAIT),
      );
    }
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.ORDERS].path });
  };

  const handleDelete = () => {
    setDeleteConfirmDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    bulkDeleteOrders(
      { ecOrders: [{ orderNo, custShopCode }] },
      {
        onSuccess: () => {
          toast.success(t('order.update:form.deleteConfirmDialog.successMessage'));
          setDeleteConfirmDialogOpen(false);
          navigate({ to: PageDef[PageEnum.ORDERS].path });
        },
        onError: (error) => {
          if (isApiError(error) && error.errors && error.errors.length > 0) {
            const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(detailedMessage);
          } else {
            toast.error(t('order.update:form.deleteConfirmDialog.errorMessage'));
          }
          setDeleteConfirmDialogOpen(false);
        },
      },
    );
  };

  const handleCopyToOrderer = () => {
    if (!canEditOrder(orderDetail?.orderStateCode, orderDetail?.custOrderStateCode)) return;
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

  if (isLoadingOrder) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (orderError) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 font-bold mb-2">{t('order.update:loadError.title')}</div>
          <div className="text-gray-600 text-sm">{t('order.update:loadError.message')}</div>
        </div>
      </div>
    );
  }

  if (!orderDetail) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 font-bold mb-2">{t('order.update:notFound.title')}</div>
          <div className="text-gray-600 text-sm">{t('order.update:notFound.message')}</div>
        </div>
      </div>
    );
  }

  const isReadOnly = !canEditOrder(orderDetail.orderStateCode, orderDetail.custOrderStateCode);
  const hideCodWrappingReceipt = allianceNo === ALLIANCE_NO_HIDE_COD_WRAPPING_RECEIPT;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-white rounded-2xl mx-6 max-md:mx-0 shadow-none border border-gray-100 [&_input:disabled]:bg-gray-50 [&_input:disabled]:text-gray-600 [&_input:disabled]:cursor-not-allowed [&_textarea:disabled]:bg-gray-50 [&_textarea:disabled]:text-gray-600 [&_textarea:disabled]:cursor-not-allowed [&_select:disabled]:bg-gray-50 [&_select:disabled]:text-gray-600 [&_button:disabled]:!bg-gray-50 [&_button:disabled]:!text-gray-600 [&_button[data-disabled]]:!bg-gray-50 [&_button[data-disabled]]:!text-gray-600 [&_button[aria-disabled=true]]:!bg-gray-50 [&_button[aria-disabled=true]]:!text-gray-600">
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
            onValueChange={(values) => setAccordionValues(values as string[])}
            className="w-full pb-4"
          >
            <div id={OrderUpdateSectionId.BASIC_INFO}>
              <OrderUpdateBasicInfoSection
                dateOrder={orderDetail.dateOrder}
                orderNo={orderDetail.orderNo}
                mallOrderNo={orderDetail.mallOrderNo || ''}
                custShopCode={orderDetail.custShopCode}
                companyCode={companyCode || ''}
                pickingNo={orderDetail.pickingNo || ''}
                custShopName={shop?.custShopName || ''}
              />
            </div>
            <div id={OrderUpdateSectionId.ORDER_ITEMS}>
              <OrderUpdateItemsSection
                control={control}
                setValue={setValue}
                cntPurchased={orderDetail.cntPurchased || 0}
                cntSubscription={orderDetail.cntSubscription || 0}
                hideCodCharge={hideCodWrappingReceipt}
                isReadOnly={isReadOnly}
                onItemDetailMapChange={handleItemDetailMapChange}
              />
            </div>
            {!hideCodWrappingReceipt && (
              <div id={OrderUpdateSectionId.RECEIPT}>
                <OrderUpdateReceiptSection
                  control={control}
                  onToggleSwitch={handleReceiptSectionToggle}
                  isReadOnly={isReadOnly}
                />
              </div>
            )}
            <div id={OrderUpdateSectionId.CUSTOMER}>
              <OrderUpdateCustomerSection
                control={control}
                onCopyToOrderer={handleCopyToOrderer}
                setValue={setValue}
                setError={setError}
                clearErrors={clearErrors}
                isReadOnly={isReadOnly}
              />
            </div>

            <div id={OrderUpdateSectionId.SHIPPING}>
              <OrderUpdateShippingSection
                control={control}
                setValue={setValue}
                siteName={orderDetail.siteName || ''}
                initialTransporterCode={
                  orderDetail.transporterCode ? String(orderDetail.transporterCode) : undefined
                }
                initialDeliveryTimeCode={
                  orderDetail.deliveryTimeCode ? String(orderDetail.deliveryTimeCode) : undefined
                }
                hideWrapping={hideCodWrappingReceipt}
                isReadOnly={isReadOnly}
              />
            </div>
            <div id={OrderUpdateSectionId.ORDER_WAIT}>
              <OrderUpdateWaitSection
                control={control}
                onToggleSwitch={handleWaitSectionToggle}
                isReadOnly={isReadOnly}
              />
            </div>
            <div id={OrderUpdateSectionId.FREE}>
              <OrderUpdateFreeSection control={control} isReadOnly={isReadOnly} />
            </div>
          </Accordion>
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
          <Button variant="outline" type="button" onClick={handleCancel} className="max-md:w-full">
            {t('common:cancel')}
          </Button>
          {isReadOnly ? (
            <Button type="submit" size="lg" disabled className="max-md:w-full">
              {t('order.update:form.submit')}
            </Button>
          ) : (
            <div className="flex gap-2 max-md:flex-col max-md:w-full max-md:gap-3">
              <div className="max-md:hidden md:block">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSavingOrder}
                  dropdownMenu={
                    <Button
                      variant="ghost"
                      className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                      type="button"
                      onClick={handleDelete}
                    >
                      <span className="ml-2">{t('order.update:form.delete')}</span>
                    </Button>
                  }
                >
                  {t('order.update:form.submit')}
                </Button>
              </div>
              <div className="max-md:flex max-md:flex-col max-md:gap-3 md:hidden">
                <Button type="submit" size="lg" disabled={isSavingOrder} className="max-md:w-full">
                  {t('order.update:form.submit')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="max-md:w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                  onClick={handleDelete}
                >
                  {t('order.update:form.delete')}
                </Button>
              </div>
            </div>
          )}
        </FeatureCardFooter>
      </div>

      <ConfirmDialog
        open={amountChangeConfirmDialogOpen}
        onOpenChange={setAmountChangeConfirmDialogOpen}
        message={t('order.update:form.amountChangeConfirmDialog.message')}
        confirmText={t('order.update:form.amountChangeConfirmDialog.confirmButton')}
        cancelText={t('order.update:form.amountChangeConfirmDialog.cancelButton')}
        onConfirm={handleAmountChangeConfirm}
        isLoading={isSavingOrder}
        loadingText={t('common:saving')}
        variant="info"
      />

      <ConfirmDialog
        open={deleteConfirmDialogOpen}
        onOpenChange={setDeleteConfirmDialogOpen}
        title={t('order.update:form.deleteConfirmDialog.title')}
        message={t('order.update:form.deleteConfirmDialog.message')}
        confirmText={t('order.update:form.deleteConfirmDialog.confirmButton')}
        cancelText={t('order.update:form.deleteConfirmDialog.cancelButton')}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        loadingText={t('common:deleting')}
        variant="danger"
      />

      <ConfirmDialog
        open={zipErrorDialog.open}
        onOpenChange={(open) => setZipErrorDialog((prev) => ({ ...prev, open }))}
        title={t('order.update:form.zipErrorDialog.title')}
        message={zipErrorDialog.message}
        confirmText={t('order.update:form.zipErrorDialog.okButton')}
        cancelText=""
        onConfirm={() => {}}
        singleButton
        iconColor="text-orange-500"
        variant="neutral"
      />

      <ConfirmDialog
        open={caseShippingErrorDialogOpen}
        onOpenChange={setCaseShippingErrorDialogOpen}
        title={t('order.update:form.caseShippingErrorDialog.title')}
        message={t('order.update:form.caseShippingErrorDialog.message')}
        confirmText={t('order.update:form.caseShippingErrorDialog.okButton')}
        cancelText=""
        onConfirm={() => {}}
        singleButton
        iconColor="text-orange-500"
        variant="neutral"
      />

      <ConfirmDialog
        open={zeroItemsErrorDialogOpen}
        onOpenChange={setZeroItemsErrorDialogOpen}
        title={t('order.update:form.zeroItemsErrorDialog.title')}
        message={t('order.update:form.zeroItemsErrorDialog.message')}
        confirmText={t('order.update:form.zeroItemsErrorDialog.okButton')}
        cancelText=""
        onConfirm={() => {}}
        singleButton
        iconColor="text-orange-500"
        variant="neutral"
      />
    </form>
  );
};

export default OrderUpdate;
