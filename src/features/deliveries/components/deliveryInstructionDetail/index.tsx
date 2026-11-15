import { Accordion, AnchorTabs, Button, toast } from '@acme/design-system';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  ORDER_STATE_CODE_FOR_SEARCH,
  ORDER_TRANSPORTER_CODE,
} from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { COD_PAYMENT_METHOD_NAMES, JP_PREFECTURES } from '../../../../shared/constants/ui';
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
import { isApiError } from '../../../../utils/axiosUtil';
import type { ApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import { convertUpdateOrderFormToDto } from '../../../orders/dtos/ec-order-update-dto';
import { useUpdateOrderMutation } from '../../../orders/hooks';
import { useAllShops } from '../../../settings/shops/hooks';
import {
  type DeliveryInstructionDetailFormType,
  convertDeliveryInstructionDetailResponseToForm,
  defaultDeliveryInstructionDetailFormValues,
} from '../../form/delivery-instruction-detail-form';
import { useDeliveryInstructionDetailQuery, useDeliveryInstructionMutations } from '../../hooks';
import DeliveryInstructionDetailBasicInfoSection from './DeliveryInstructionDetailBasicInfoSection';
import DeliveryInstructionDetailCustomerSection from './DeliveryInstructionDetailCustomerSection';
import DeliveryInstructionDetailFreeSection from './DeliveryInstructionDetailFreeSection';
import DeliveryInstructionDetailHoldSection from './DeliveryInstructionDetailHoldSection';
import DeliveryInstructionDetailItemsSection from './DeliveryInstructionDetailItemsSection';
import DeliveryInstructionDetailShippingSection from './DeliveryInstructionDetailShippingSection';

export enum DeliveryInstructionDetailSectionId {
  BASIC_INFO = 'delivery-basic-info',
  ITEMS = 'delivery-items',
  CUSTOMER = 'delivery-customer',
  SHIPPING = 'delivery-shipping',
  HOLD = 'delivery-hold',
  FREE = 'delivery-free',
}

export const DeliveryInstructionDetail = () => {
  const [accordionValues, setAccordionValues] = useState<string[]>([
    DeliveryInstructionDetailSectionId.BASIC_INFO,
    DeliveryInstructionDetailSectionId.ITEMS,
    DeliveryInstructionDetailSectionId.CUSTOMER,
    DeliveryInstructionDetailSectionId.SHIPPING,
    DeliveryInstructionDetailSectionId.FREE,
  ]);
  const queryClient = useQueryClient();

  const { custShopCode, orderNo } = useParams({ strict: false }) as {
    custShopCode: string;
    orderNo: string;
  };

  const navigate = useNavigate();
  const { shops } = useAllShops();
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();
  const delivSlipIssueMethodCodes = useMemo(
    () => getDelivSlipIssueMethodAllowedCodes(delivSlipIssueMethods),
    [delivSlipIssueMethods],
  );
  const shop = shops.find((s) => s.custShopCode === custShopCode);
  const selectedShopDelivSlipIssueMethodCode = useMemo(() => {
    return normalizeDelivSlipIssueMethodCode(shop?.delivSlipIssueMethodCode, delivSlipIssueMethods);
  }, [shop?.delivSlipIssueMethodCode, delivSlipIssueMethods]);

  const {
    data: deliveryInstructionDetail,
    isLoading: isLoadingDetail,
    error: detailError,
  } = useDeliveryInstructionDetailQuery({ orderNo, custShopCode });
  const { updateOrder, isUpdatingOrder } = useUpdateOrderMutation();
  const { deleteDeliveryInstruction, isDeleting } = useDeliveryInstructionMutations();
  const [deleteConfirmDialogOpen, setDeleteConfirmDialogOpen] = useState(false);

  const { control, handleSubmit, setValue, getValues, reset, setError, clearErrors } =
    useForm<DeliveryInstructionDetailFormType>({
      defaultValues: defaultDeliveryInstructionDetailFormValues,
      mode: 'onSubmit',
    });

  const { paymentMethods } = usePaymentMethods();

  const containsAnyPrefecture = (address: string | undefined): boolean => {
    const addr = address?.trim();
    if (!addr) return false;
    return JP_PREFECTURES.some((pref) => addr.includes(pref));
  };

  const handleOpenDeleteConfirm = () => {
    setDeleteConfirmDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    deleteDeliveryInstruction(orderNo, {
      onSuccess: () => {
        setDeleteConfirmDialogOpen(false);
        toast.success(t('delivery.list:notifications.delete.success', { orderNo }));
        navigate({ to: PageDef[PageEnum.DELIVERIES].path });
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(t('delivery.list:notifications.delete.error'));
        }
      },
    });
  };

  const validatePrefectureNotInAddress1 = (
    formData: DeliveryInstructionDetailFormType,
  ): boolean => {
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

  const validateZipCodes = async (
    formData: DeliveryInstructionDetailFormType,
  ): Promise<boolean> => {
    if (formData.toOverseas) return true;

    const paymentMethodName =
      paymentMethods.find((pm) => pm.code === formData.paymentMethodCode)?.name ?? '';
    const isCod = COD_PAYMENT_METHOD_NAMES.some((name) => paymentMethodName.includes(name));
    const isSagawa = formData.transporterCode === ORDER_TRANSPORTER_CODE.SAGAWA_HIKYAKU;
    const zipCheckMsg = t(
      'order.update:form.customerSection.shippingZipCode.validation.zipCheckFailed',
    );

    const shippingZip = formData.shippingZipCode?.replace(/-/g, '').trim();
    if (shippingZip?.length === 7) {
      try {
        await SearchUtil.searchAddressByZipCode({
          zipCode: shippingZip,
          isCod,
          isSagawa,
        });
      } catch {
        setError('shippingZipCode', { type: 'manual', message: zipCheckMsg });
        return false;
      }
    }

    const orderZip = formData.orderZipCode?.replace(/-/g, '').trim();
    if (orderZip?.length === 7) {
      try {
        await SearchUtil.searchAddressByZipCode({
          zipCode: orderZip,
          isCod,
          isSagawa,
        });
      } catch {
        setError('orderZipCode', { type: 'manual', message: zipCheckMsg });
        return false;
      }
    }

    return true;
  };

  const validateAmtTotalNotNegative = (formData: DeliveryInstructionDetailFormType): boolean => {
    if (formData.amtTotal >= 0) {
      return true;
    }
    toast.error('Enter a total amount of 0 or more.');
    return false;
  };

  const validateCostValuesNotNegative = (formData: DeliveryInstructionDetailFormType): boolean => {
    const headerCosts = [
      formData.amtPurchaseTotal,
      formData.amtPointUsing,
      formData.amtCouponUsing,
      formData.amtDiscount,
      formData.taxCost,
      formData.amtTotal,
      formData.amtShippingCharge,
      formData.amtCodCharge,
      formData.amtWrappingCharge,
      formData.amtSundryCharge,
      formData.amtPaymentTotal,
    ];
    if (headerCosts.some((value) => value < 0)) {
      toast.error('Enter an amount of 0 or more.');
      return false;
    }

    const hasNegativeUnitPrice = formData.updateOrderItems.some(
      (item) => typeof item.unitPrice === 'number' && item.unitPrice < 0,
    );
    if (hasNegativeUnitPrice) {
      toast.error('Enter an amount of 0 or more.');
      return false;
    }

    return true;
  };

  useEffect(() => {
    if (!deliveryInstructionDetail) {
      return;
    }
    const formData = convertDeliveryInstructionDetailResponseToForm(deliveryInstructionDetail);
    reset(formData);

    const initialAccordionValues: string[] = [
      DeliveryInstructionDetailSectionId.BASIC_INFO,
      DeliveryInstructionDetailSectionId.ITEMS,
      DeliveryInstructionDetailSectionId.CUSTOMER,
      DeliveryInstructionDetailSectionId.SHIPPING,
      DeliveryInstructionDetailSectionId.FREE,
      ...Array.from(
        { length: Math.min(formData.updateOrderItems?.length ?? 0, 5) },
        (_, i) => `order-item-${i}`,
      ),
    ];
    if (deliveryInstructionDetail.waitForConfirmFlag) {
      initialAccordionValues.push(DeliveryInstructionDetailSectionId.HOLD);
    }
    setAccordionValues(initialAccordionValues);
  }, [deliveryInstructionDetail, reset]);

  useEffect(() => {
    if (!deliveryInstructionDetail || !selectedShopDelivSlipIssueMethodCode) {
      return;
    }
    const currentDelivSlipIssueMethodCode = getValues('delivSlipIssueMethodCode');
    if (!currentDelivSlipIssueMethodCode) {
      setValue('delivSlipIssueMethodCode', selectedShopDelivSlipIssueMethodCode, {
        shouldDirty: false,
      });
    }
  }, [deliveryInstructionDetail, getValues, selectedShopDelivSlipIssueMethodCode, setValue]);

  const tabs = useMemo(
    () => [
      {
        label: t('delivery.detail:sections.basicInfo.tab'),
        targetId: DeliveryInstructionDetailSectionId.BASIC_INFO,
      },
      {
        label: t('delivery.detail:sections.items.tab'),
        targetId: DeliveryInstructionDetailSectionId.ITEMS,
      },
      {
        label: t('delivery.detail:sections.customer.tab'),
        targetId: DeliveryInstructionDetailSectionId.CUSTOMER,
      },
      {
        label: t('delivery.detail:sections.shipping.tab'),
        targetId: DeliveryInstructionDetailSectionId.SHIPPING,
      },
      {
        label: t('delivery.detail:sections.hold.tab'),
        targetId: DeliveryInstructionDetailSectionId.HOLD,
      },
      {
        label: t('delivery.detail:sections.free.tab'),
        targetId: DeliveryInstructionDetailSectionId.FREE,
      },
    ],
    [],
  );

  const onSubmit = async (formData: DeliveryInstructionDetailFormType) => {
    if (!orderNo || !custShopCode) {
      return;
    }
    const normalizedDelivSlipIssueMethodCode = String(
      formData.delivSlipIssueMethodCode ?? '',
    ).trim();
    if (!normalizedDelivSlipIssueMethodCode) {
      setError('delivSlipIssueMethodCode', {
        type: 'manual',
        message: t(
          'order.update:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode.validation.required',
        ),
      });
      return;
    }
    if (!delivSlipIssueMethodCodes.includes(normalizedDelivSlipIssueMethodCode)) {
      setError('delivSlipIssueMethodCode', {
        type: 'manual',
        message: t(
          'order.update:form.shippingSection.deliveryInfo.delivSlipIssueMethodCode.validation.invalid',
        ),
      });
      return;
    }
    clearErrors('delivSlipIssueMethodCode');
    if (!validatePrefectureNotInAddress1(formData)) {
      return;
    }
    if (!validateAmtTotalNotNegative(formData)) {
      return;
    }
    if (!validateCostValuesNotNegative(formData)) {
      return;
    }
    if (!(await validateZipCodes(formData))) {
      return;
    }
    const requestBody = convertUpdateOrderFormToDto(formData, { orderNo, custShopCode });
    try {
      await updateOrder(requestBody);
      toast.success(t('delivery.detail:form.success'));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.deliveries.all() }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.deliveries.detail({ orderNo, custShopCode }),
        }),
      ]);
      navigate({ to: PageDef[PageEnum.DELIVERIES].path });
    } catch (error) {
      if (isApiError(error) && error.errors?.length) {
        const detailedMessage = error.errors.map((apiError) => apiError.error.message).join('\n');
        toast.error(detailedMessage);
        return;
      }
      toast.error(t('delivery.detail:form.error.default'));
    }
  };

  const handleWaitSectionToggle = (checked: boolean) => {
    if (deliveryInstructionDetail?.orderStateCode === ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP)
      return;
    if (checked) {
      if (!accordionValues.includes(DeliveryInstructionDetailSectionId.HOLD)) {
        setAccordionValues((prev) => [...prev, DeliveryInstructionDetailSectionId.HOLD]);
      }
    } else {
      setAccordionValues((prev) =>
        prev.filter((value) => value !== DeliveryInstructionDetailSectionId.HOLD),
      );
    }
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.DELIVERIES].path });
  };

  const handleCopyToOrderer = () => {
    if (deliveryInstructionDetail?.orderStateCode === ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP)
      return;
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

  if (isLoadingDetail) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (detailError || !deliveryInstructionDetail) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-red-500">{t('delivery.detail:notFound.message')}</div>
      </div>
    );
  }

  const isReadOnly =
    deliveryInstructionDetail.orderStateCode === ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
      <div className="bg-white rounded-2xl mx-6 max-md:mx-0 shadow-none border border-gray-100 [&_input:disabled]:bg-gray-50 [&_input:disabled]:text-gray-600 [&_input:disabled]:cursor-not-allowed [&_textarea:disabled]:bg-gray-50 [&_textarea:disabled]:text-gray-600 [&_textarea:disabled]:cursor-not-allowed [&_select:disabled]:bg-gray-50 [&_select:disabled]:text-gray-600 [&_button:disabled]:!bg-gray-50 [&_button:disabled]:!text-gray-600 [&_button[data-disabled]]:!bg-gray-50 [&_button[data-disabled]]:!text-gray-600 [&_button[aria-disabled=true]]:!bg-gray-50 [&_button[aria-disabled=true]]:!text-gray-600">
        <div className="px-6 max-md:px-4 w-full pb-4">
          <div className="max-md:overflow-x-auto max-md:whitespace-nowrap md:hidden">
            <AnchorTabs
              className="pt-4 max-md:min-w-max max-md:[&>*]:flex-none"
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
            onValueChange={(values) =>
              setAccordionValues(values as DeliveryInstructionDetailSectionId[])
            }
            className="w-full pb-4"
          >
            <div id={DeliveryInstructionDetailSectionId.BASIC_INFO}>
              <DeliveryInstructionDetailBasicInfoSection
                dateOrder={deliveryInstructionDetail.dateOrder}
                orderNo={deliveryInstructionDetail.orderNo}
                mallOrderNo={deliveryInstructionDetail.mallOrderNo || ''}
                custShopCode={deliveryInstructionDetail.custShopCode}
                pickingNo={deliveryInstructionDetail.pickingNo || ''}
                custShopName={shop?.custShopName || ''}
              />
            </div>
            <div id={DeliveryInstructionDetailSectionId.ITEMS}>
              <DeliveryInstructionDetailItemsSection
                control={control}
                setValue={setValue}
                cntPurchased={deliveryInstructionDetail.cntPurchased || 0}
                cntSubscription={deliveryInstructionDetail.cntSubscription || 0}
                isReadOnly={isReadOnly}
              />
            </div>
            <div id={DeliveryInstructionDetailSectionId.CUSTOMER}>
              <DeliveryInstructionDetailCustomerSection
                control={control}
                onCopyToOrderer={handleCopyToOrderer}
                setValue={setValue}
                setError={setError}
                clearErrors={clearErrors}
                paymentMethodCode={deliveryInstructionDetail.paymentMethodCode || undefined}
                transporterCode={
                  deliveryInstructionDetail.transporterCode
                    ? String(deliveryInstructionDetail.transporterCode)
                    : undefined
                }
                isReadOnly={isReadOnly}
              />
            </div>

            <div id={DeliveryInstructionDetailSectionId.SHIPPING}>
              <DeliveryInstructionDetailShippingSection
                control={control}
                setValue={setValue}
                siteName={deliveryInstructionDetail.siteName || ''}
                initialTransporterCode={deliveryInstructionDetail.transporterCode || ''}
                initialDeliveryTimeCode={
                  deliveryInstructionDetail.deliveryTimeCode
                    ? String(deliveryInstructionDetail.deliveryTimeCode)
                    : undefined
                }
                isReadOnly={isReadOnly}
              />
            </div>
            <div id={DeliveryInstructionDetailSectionId.HOLD}>
              <DeliveryInstructionDetailHoldSection
                control={control}
                onToggleSwitch={handleWaitSectionToggle}
                isReadOnly={isReadOnly}
              />
            </div>

            <div id={DeliveryInstructionDetailSectionId.FREE}>
              <DeliveryInstructionDetailFreeSection control={control} isReadOnly={isReadOnly} />
            </div>
          </Accordion>
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3">
          <Button variant="outline" type="button" onClick={handleCancel} className="max-md:w-full">
            {t('common:cancel')}
          </Button>
          {isReadOnly ? (
            <Button type="submit" size="lg" disabled className="max-md:w-[calc(100%-2rem)]">
              {t('delivery.detail:form.submit')}
            </Button>
          ) : (
            <Button
              type="submit"
              size="lg"
              disabled={isUpdatingOrder}
              className="max-md:w-[calc(100%-2rem)]"
              dropdownMenu={
                <Button
                  variant="ghost"
                  className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                  type="button"
                  onClick={handleOpenDeleteConfirm}
                >
                  <span className="ml-2">{t('delivery.detail:form.delete')}</span>
                </Button>
              }
            >
              {t('delivery.detail:form.submit')}
            </Button>
          )}
        </FeatureCardFooter>
      </div>

      <ConfirmDialog
        open={deleteConfirmDialogOpen}
        onOpenChange={setDeleteConfirmDialogOpen}
        title={t('delivery.list:deleteConfirmDialog.title')}
        message={t('delivery.list:deleteConfirmDialog.single.message', { orderNo })}
        confirmText={t('delivery.list:deleteConfirmDialog.confirmButton')}
        cancelText={t('delivery.list:deleteConfirmDialog.cancelButton')}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        loadingText={t('common:deleting')}
        variant="danger"
      />
    </form>
  );
};
export default DeliveryInstructionDetail;
