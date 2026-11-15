import { yupResolver } from '@hookform/resolvers/yup';
import { Accordion, AnchorTabs, Button, toast } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import { useDelivSlipIssueMethods } from '../../../../shared/systemMasters/hooks';
import { getDelivSlipIssueMethodAllowedCodes } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { getErrorIdFromApiError, getErrorMessage } from '../../../../utils/axiosUtil';
import { useAuth } from '../../../auth/hooks';
import { useAllShops } from '../../../settings/shops/hooks';
import { convertOrderDetailToForm } from '../../dtos/ec-order-update-dto';
import type { UpdateOrderFormType } from '../../form/order-update-form';
import { defaultUpdateOrderFormValues, updateOrderSchema } from '../../form/order-update-form';
import { useOrderDetailQuery, useShippedDelivSlipPdfDownload } from '../../hooks';
import OrderShippedBasicInfoSection from './OrderShippedBasicInfoSection';
import OrderShippedCustomerSection from './OrderShippedCustomerSection';
import OrderShippedFreeSection from './OrderShippedFreeSection';
import OrderShippedItemsSection from './OrderShippedItemsSection';
import OrderShippedReceiptSection from './OrderShippedReceiptSection';
import OrderShippedShippingSection from './OrderShippedShippingSection';
import OrderShippedWaitSection from './OrderShippedWaitSection';

export enum OrderShippedSectionId {
  BASIC_INFO = 'order-basic-info',
  ORDER_ITEMS = 'order-items',
  RECEIPT = 'order-receipt',
  CUSTOMER = 'order-customer',
  SHIPPING = 'order-shipping',
  ORDER_WAIT = 'order-wait',
  FREE = 'order-free',
}

const tabs = [
  {
    label: t('order.shipped:basicInfoSection.title'),
    targetId: OrderShippedSectionId.BASIC_INFO,
  },
  {
    label: t('order.shipped:form.updateOrderItemsSection.title'),
    targetId: OrderShippedSectionId.ORDER_ITEMS,
  },
  {
    label: t('order.shipped:form.receiptSection.title'),
    targetId: OrderShippedSectionId.RECEIPT,
  },
  {
    label: t('order.shipped:form.customerSection.title'),
    targetId: OrderShippedSectionId.CUSTOMER,
  },
  {
    label: t('order.shipped:form.shippingSection.deliveryInfo.title'),
    targetId: OrderShippedSectionId.SHIPPING,
  },
  {
    label: t('order.shipped:form.waitSection.title'),
    targetId: OrderShippedSectionId.ORDER_WAIT,
  },
  {
    label: t('order.shipped:form.freeSection.title'),
    targetId: OrderShippedSectionId.FREE,
  },
];

export const OrderShipped: React.FC = () => {
  const [accordionValues, setAccordionValues] = useState<OrderShippedSectionId[]>([
    OrderShippedSectionId.ORDER_ITEMS,
    OrderShippedSectionId.CUSTOMER,
    OrderShippedSectionId.SHIPPING,
    OrderShippedSectionId.FREE,
  ]);
  const [isLoadedOrderDetail, setIsLoadedOrderDetail] = useState(false);

  const { custShopCode, orderNo } = useParams({ strict: false }) as {
    custShopCode: string;
    orderNo: string;
  };

  const navigate = useNavigate();
  const { companyCode } = useAuth();
  const { shops } = useAllShops();
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();
  const delivSlipIssueMethodCodes = useMemo(
    () => getDelivSlipIssueMethodAllowedCodes(delivSlipIssueMethods),
    [delivSlipIssueMethods],
  );
  const shop = shops.find((s) => s.custShopCode === custShopCode);

  const {
    data: orderDetail,
    isLoading: isLoadingOrder,
    error: orderError,
  } = useOrderDetailQuery(orderNo, custShopCode);
  const { downloadDelivSlipPdf, isDownloadingDelivSlipPdf } = useShippedDelivSlipPdfDownload();

  const { control, setValue, getValues, reset } = useForm<UpdateOrderFormType>({
    resolver: yupResolver(
      updateOrderSchema(t, delivSlipIssueMethodCodes),
    ) as unknown as Resolver<UpdateOrderFormType>,
    defaultValues: defaultUpdateOrderFormValues,
    mode: 'onSubmit',
  });
  const isReadOnly = true;

  useEffect(() => {
    if (orderDetail && !isLoadedOrderDetail) {
      const formData = convertOrderDetailToForm(orderDetail);
      reset(formData);

      const initialAccordionValues: OrderShippedSectionId[] = [
        OrderShippedSectionId.ORDER_ITEMS,
        OrderShippedSectionId.CUSTOMER,
        OrderShippedSectionId.SHIPPING,
        OrderShippedSectionId.FREE,
      ];
      if (orderDetail.isIssueReceipt) {
        initialAccordionValues.push(OrderShippedSectionId.RECEIPT);
      }
      if (orderDetail.waitForConfirmFlag) {
        initialAccordionValues.push(OrderShippedSectionId.ORDER_WAIT);
      }
      setAccordionValues(initialAccordionValues);
      setIsLoadedOrderDetail(true);
    }
  }, [orderDetail, reset, isLoadedOrderDetail]);

  const handleReceiptSectionToggle = (checked: boolean) => {
    if (isReadOnly) {
      return;
    }
    if (checked) {
      if (!accordionValues.includes(OrderShippedSectionId.RECEIPT)) {
        setAccordionValues((prev) => [...prev, OrderShippedSectionId.RECEIPT]);
      }
    } else {
      setAccordionValues((prev) => prev.filter((value) => value !== OrderShippedSectionId.RECEIPT));
    }
  };

  const handleWaitSectionToggle = (checked: boolean) => {
    if (isReadOnly) {
      return;
    }
    if (checked) {
      if (!accordionValues.includes(OrderShippedSectionId.ORDER_WAIT)) {
        setAccordionValues((prev) => [...prev, OrderShippedSectionId.ORDER_WAIT]);
      }
    } else {
      setAccordionValues((prev) =>
        prev.filter((value) => value !== OrderShippedSectionId.ORDER_WAIT),
      );
    }
  };

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.ORDER_SHIPPED_LIST].path });
  };

  const handleDownloadDelivSlip = () => {
    toast.info(t('order.shipped:toast.delivSlipDownloading'));
    downloadDelivSlipPdf(
      { custShopCode, orderNo },
      {
        onSuccess: () => toast.success(t('order.shipped:toast.delivSlipDownloadSuccess')),
        onError: (error) => {
          const errorId = getErrorIdFromApiError(error);
          if (errorId === 'DELIV_SLIP_001') {
            toast.error(t('order.shipped:toast.delivSlipNotFound'));
            return;
          }

          toast.error(getErrorMessage(error, t('order.shipped:toast.delivSlipDownloadError')));
        },
      },
    );
  };

  const handleCopyToOrderer = () => {
    if (isReadOnly) {
      return;
    }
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

  if (orderError || !orderDetail) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-red-500">{t('order.shipped:error.notFound')}</div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <div className="bg-white rounded-2xl mx-6 shadow-none border border-gray-100 max-md:mx-0 [&_input:disabled]:bg-gray-50 [&_input:disabled]:text-gray-600 [&_input:disabled]:cursor-not-allowed [&_textarea:disabled]:bg-gray-50 [&_textarea:disabled]:text-gray-600 [&_textarea:disabled]:cursor-not-allowed [&_select:disabled]:bg-gray-50 [&_select:disabled]:text-gray-600 [&_button:disabled]:!bg-gray-50 [&_button:disabled]:!text-gray-600 [&_button[data-disabled]]:!bg-gray-50 [&_button[data-disabled]]:!text-gray-600 [&_button[aria-disabled=true]]:!bg-gray-50 [&_button[aria-disabled=true]]:!text-gray-600">
        <div className="px-6 max-md:px-4 w-full pb-4">
          <div className="max-lg:-mx-4 max-lg:px-4 max-lg:overflow-x-auto">
            <AnchorTabs
              className="pt-4 max-lg:w-max max-lg:whitespace-nowrap"
              items={tabs}
              sticky
              scrollOffset={40}
            />
          </div>
          <Accordion
            type="multiple"
            value={accordionValues}
            onValueChange={(values) => setAccordionValues(values as OrderShippedSectionId[])}
            className="w-full pb-4"
          >
            <div id={OrderShippedSectionId.BASIC_INFO}>
              <OrderShippedBasicInfoSection
                dateOrder={orderDetail.dateOrder}
                orderNo={orderDetail.orderNo}
                mallOrderNo={orderDetail.mallOrderNo || ''}
                custShopCode={orderDetail.custShopCode}
                companyCode={companyCode || ''}
                pickingNo={orderDetail.pickingNo || ''}
                custShopName={shop?.custShopName || ''}
              />
            </div>
            <div id={OrderShippedSectionId.ORDER_ITEMS}>
              <OrderShippedItemsSection
                control={control}
                setValue={setValue}
                isReadOnly={isReadOnly}
                cntPurchased={orderDetail.cntPurchased || 0}
                cntSubscription={orderDetail.cntSubscription || 0}
              />
            </div>
            <div id={OrderShippedSectionId.RECEIPT}>
              <OrderShippedReceiptSection
                control={control}
                isReadOnly={isReadOnly}
                onToggleSwitch={handleReceiptSectionToggle}
              />
            </div>
            <div id={OrderShippedSectionId.CUSTOMER}>
              <OrderShippedCustomerSection
                control={control}
                isReadOnly={isReadOnly}
                onCopyToOrderer={handleCopyToOrderer}
                setValue={setValue}
                paymentMethodCode={orderDetail.paymentMethodCode || undefined}
                transporterCode={
                  orderDetail.transporterCode ? String(orderDetail.transporterCode) : undefined
                }
              />
            </div>

            <div id={OrderShippedSectionId.SHIPPING}>
              <OrderShippedShippingSection
                control={control}
                setValue={setValue}
                isReadOnly={isReadOnly}
                siteName={orderDetail.siteName || ''}
              />
            </div>
            <div id={OrderShippedSectionId.ORDER_WAIT}>
              <OrderShippedWaitSection
                control={control}
                isReadOnly={isReadOnly}
                onToggleSwitch={handleWaitSectionToggle}
              />
            </div>

            <div id={OrderShippedSectionId.FREE}>
              <OrderShippedFreeSection control={control} isReadOnly={isReadOnly} />
            </div>
          </Accordion>
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
          <Button variant="outline" type="button" onClick={handleBack} className="max-md:w-full">
            {t('common:back')}
          </Button>
          <Button
            type="button"
            onClick={handleDownloadDelivSlip}
            disabled={isDownloadingDelivSlipPdf}
            className="max-md:w-full"
          >
            {t('order.shipped:form.downloadDelivSlip')}
          </Button>
        </FeatureCardFooter>
      </div>
    </form>
  );
};

export default OrderShipped;
