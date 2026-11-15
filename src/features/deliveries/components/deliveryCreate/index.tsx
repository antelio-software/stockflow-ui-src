import {
  Accordion,
  AnchorTabs,
  Button,
  Separator,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useMemo, useState } from 'react';
import { type Resolver, useForm, useWatch } from 'react-hook-form';

import { ORDER_TRANSPORTER_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { COD_PAYMENT_METHOD_NAMES, JP_PREFECTURES } from '../../../../shared/constants/ui';
import { FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import {
  useDelivSlipIssueMethods,
  usePaymentMethods,
} from '../../../../shared/systemMasters/hooks';
import {
  getDelivSlipIssueMethodAllowedCodes,
  normalizeDelivSlipIssueMethodCode,
} from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import { isApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import { useAllShops } from '../../../settings/shops/hooks';
import {
  type CreateDeliveryFormType,
  convertCreateDeliveryFormToRequest,
  createDeliveryResolver,
  createEmptyDeliveryItem,
  defaultCreateDeliveryFormValues,
} from '../../form/create-delivery-form';
import { useCreateDeliveryInstructionMutation } from '../../hooks';
import DeliveryCreateBasicInfoSection from './DeliveryCreateBasicInfoSection';
import DeliveryCreateCustomerSection from './DeliveryCreateCustomerSection';
import DeliveryCreateItemsSection from './DeliveryCreateItemsSection';
import DeliveryCreateShippingSection from './DeliveryCreateShippingSection';

export enum DeliveryCreateSectionId {
  BASIC_INFO = 'delivery-basic-info',
  ITEMS = 'delivery-items',
  CUSTOMER = 'delivery-customer',
  SHIPPING = 'delivery-shipping',
}

export const DeliveryCreate = () => {
  const [accordionValues, setAccordionValues] = useState<DeliveryCreateSectionId[]>([
    DeliveryCreateSectionId.BASIC_INFO,
    DeliveryCreateSectionId.ITEMS,
    DeliveryCreateSectionId.CUSTOMER,
    DeliveryCreateSectionId.SHIPPING,
  ]);

  const navigate = useNavigate();
  const { createDeliveryInstruction, isCreatingDeliveryInstruction } =
    useCreateDeliveryInstructionMutation();
  const { delivSlipIssueMethods } = useDelivSlipIssueMethods();
  const delivSlipIssueMethodCodes = useMemo(
    () => getDelivSlipIssueMethodAllowedCodes(delivSlipIssueMethods),
    [delivSlipIssueMethods],
  );

  const form = useForm<CreateDeliveryFormType>({
    resolver: createDeliveryResolver(
      t,
      delivSlipIssueMethodCodes,
    ) as unknown as Resolver<CreateDeliveryFormType>,
    defaultValues: defaultCreateDeliveryFormValues,
    mode: 'onSubmit',
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = form;

  const { paymentMethods } = usePaymentMethods();
  const { shops } = useAllShops();
  const selectedCustShopCode = useWatch({ control, name: 'custShopCode' });
  const selectedShopDelivSlipIssueMethodCode = useMemo(() => {
    if (!selectedCustShopCode) {
      return undefined;
    }

    const selectedShop = shops.find((shop) => shop.custShopCode === selectedCustShopCode);
    return normalizeDelivSlipIssueMethodCode(
      selectedShop?.delivSlipIssueMethodCode,
      delivSlipIssueMethods,
    );
  }, [selectedCustShopCode, shops, delivSlipIssueMethods]);

  useEffect(() => {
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

  const validatePrefectureNotInAddress1 = (formData: CreateDeliveryFormType): boolean => {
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
    return !hasError;
  };

  const validateZipCodes = async (formData: CreateDeliveryFormType): Promise<boolean> => {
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
    return true;
  };

  const tabs = [
    {
      label: t('delivery.create:sections.basicInfo.tab'),
      targetId: DeliveryCreateSectionId.BASIC_INFO,
    },
    {
      label: t('delivery.create:sections.items.tab'),
      targetId: DeliveryCreateSectionId.ITEMS,
    },
    {
      label: t('delivery.create:sections.customer.tab'),
      targetId: DeliveryCreateSectionId.CUSTOMER,
    },
    {
      label: t('delivery.create:sections.shipping.tab'),
      targetId: DeliveryCreateSectionId.SHIPPING,
    },
  ];

  const onSubmit = async (formData: CreateDeliveryFormType) => {
    if (!validatePrefectureNotInAddress1(formData)) {
      return;
    }
    if (!(await validateZipCodes(formData))) {
      return;
    }
    try {
      const requestBody = convertCreateDeliveryFormToRequest(formData);
      await createDeliveryInstruction(requestBody);
      toast.success(t('delivery.create:form.success'));
      reset({
        ...defaultCreateDeliveryFormValues,
        ecOrderItems: [createEmptyDeliveryItem()],
      });
      navigate({ to: PageDef[PageEnum.DELIVERIES].path });
    } catch (error) {
      if (isApiError(error)) {
        toast.error(error.message ?? t('delivery.create:form.error.default'));
      } else {
        toast.error(t('delivery.create:form.error.default'));
      }
    }
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.DELIVERIES].path });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
      <div className="bg-white rounded-2xl mx-6 max-md:mx-0 shadow-none border border-gray-100">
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
            onValueChange={(values) => setAccordionValues(values as DeliveryCreateSectionId[])}
            className="w-full pb-4"
          >
            <div id={DeliveryCreateSectionId.BASIC_INFO}>
              <DeliveryCreateBasicInfoSection
                control={control}
                sectionId={DeliveryCreateSectionId.BASIC_INFO}
              />
            </div>
            <Separator className="mt-1" />
            <div id={DeliveryCreateSectionId.ITEMS}>
              <DeliveryCreateItemsSection
                control={control}
                sectionId={DeliveryCreateSectionId.ITEMS}
                errors={errors}
              />
            </div>
            <Separator className="mt-1" />
            <div id={DeliveryCreateSectionId.CUSTOMER}>
              <DeliveryCreateCustomerSection
                control={control}
                sectionId={DeliveryCreateSectionId.CUSTOMER}
                setValue={setValue}
              />
            </div>
            <Separator className="mt-1" />
            <div id={DeliveryCreateSectionId.SHIPPING}>
              <DeliveryCreateShippingSection
                control={control}
                sectionId={DeliveryCreateSectionId.SHIPPING}
                setValue={setValue}
              />
            </div>
          </Accordion>
        </div>
        <FeatureCardFooter className="mt-6 max-md:flex-col max-md:gap-3 max-md:p-3">
          <Button variant="outline" type="button" onClick={handleCancel} className="max-md:w-full">
            {t('common:cancel')}
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={isCreatingDeliveryInstruction}
            className="max-md:w-full"
          >
            {t('delivery.create:form.submit')}
          </Button>
        </FeatureCardFooter>
      </div>
    </form>
  );
};

export default DeliveryCreate;
