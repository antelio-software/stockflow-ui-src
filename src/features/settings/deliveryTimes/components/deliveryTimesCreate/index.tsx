import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Tabs, TabsContent, toast } from '@acme/design-system';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { CACHE_TIMES } from '../../../../../shared/constants/cache';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../../shared/constants/queryKeys';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import { useAllShops } from '../../../shops/hooks';
import { useTransportersAllQuery } from '../../../transporters/hooks';
import { deliveryTimeApi } from '../../api';
import { type DeliveryTimesCreateFormValues, createDeliveryTimesCreateSchema } from '../../form';
import { useCreateDeliveryTimeExchangesMutation, useDeliveryTimesQuery } from '../../hooks';
import { DeliveryTimesTabsList } from '../DeliveryTimesTabsList';
import { DeliveryTimesCreateForm } from './DeliveryTimesCreateForm';

const DeliveryTimesCreateSection: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutateAsync: createDeliveryTimeExchanges, isPending } =
    useCreateDeliveryTimeExchangesMutation();
  const { shops, isLoading: isLoadingShops, isError: isShopError } = useAllShops();
  const {
    data: transportersData,
    isLoading: isLoadingTransporters,
    isError: isTransportersError,
  } = useTransportersAllQuery();

  const deliveryTimesCreateSchema = createDeliveryTimesCreateSchema(t);

  const { control, handleSubmit, watch } = useForm<DeliveryTimesCreateFormValues>({
    resolver: yupResolver(deliveryTimesCreateSchema) as Resolver<DeliveryTimesCreateFormValues>,
    defaultValues: {
      custShopCode: '',
      transporterCode: '',
      deliveryTimeNameFrom: '',
      deliveryTimeCodeTo: '',
    },
    mode: 'onChange',
  });

  const transporterCode = watch('transporterCode');
  const {
    data: deliveryTimesData,
    isLoading: isLoadingDeliveryTimes,
    isError: isDeliveryTimesError,
  } = useDeliveryTimesQuery(transporterCode);

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES].path });
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES].path });
    }
  };

  const onSubmit: SubmitHandler<DeliveryTimesCreateFormValues> = async (data) => {
    try {
      await createDeliveryTimeExchanges({
        custShopCode: data.custShopCode,
        transporterCode: data.transporterCode,
        deliveryTimeNameFrom: data.deliveryTimeNameFrom.trim(),
        deliveryTimeCodeTo: data.deliveryTimeCodeTo,
      });
      const selectedShop = shops.find((shop) => shop.custShopCode === data.custShopCode);
      const selectedTransporter = transportersData?.find(
        (transporter) => transporter.code === data.transporterCode,
      );
      const selectedDeliveryTime = deliveryTimesData?.find(
        (deliveryTime) => deliveryTime.deliveryTimeCode === data.deliveryTimeCodeTo,
      );
      if (import.meta.env.DEV && (!selectedShop || !selectedTransporter || !selectedDeliveryTime)) {
        console.warn('Delivery time create cache update skipped due to missing lookup data', {
          hasShop: Boolean(selectedShop),
          hasTransporter: Boolean(selectedTransporter),
          hasDeliveryTime: Boolean(selectedDeliveryTime),
        });
      }
      queryClient.invalidateQueries({
        queryKey: queryKeys.settings.deliveryTimeExchanges.all(),
        exact: false,
      });
      toast.success(t('setting.delivery-times:create.toast.success'));
      handleBack();
    } catch (_error) {
      toast.error(t('setting.delivery-times:create.toast.failed'));
    }
  };

  const onError = () => {
    toast.error(t('setting.delivery-times:create.toast.failed'));
  };

  const transporters = transportersData ?? [];
  const deliveryTimesQueries = useQueries({
    queries: transporters.map((transporter) => ({
      queryKey: queryKeys.settings.deliveryTimes(transporter.code),
      queryFn: () => deliveryTimeApi.getDeliveryTimes(transporter.code),
      staleTime: CACHE_TIMES.LONG,
      gcTime: CACHE_TIMES.VERY_LONG,
      enabled: transporters.length > 0,
    })),
  });
  const isLoadingTransporterDeliveryTimes =
    transporters.length > 0 && deliveryTimesQueries.some((query) => query.isLoading);
  const isTransporterDeliveryTimesError = deliveryTimesQueries.some((query) => query.isError);
  const filteredTransporters = transporters.filter((_, index) => {
    const queryResult = deliveryTimesQueries[index];
    if (!queryResult || !queryResult.isSuccess) {
      return false;
    }
    const data = queryResult.data;
    return Array.isArray(data) && data.length > 0;
  });
  const deliveryTimes = deliveryTimesData ?? [];

  if (
    isLoadingShops ||
    isLoadingTransporters ||
    isLoadingDeliveryTimes ||
    isLoadingTransporterDeliveryTimes
  ) {
    return <Loading />;
  }

  if (
    isShopError ||
    isTransportersError ||
    isDeliveryTimesError ||
    isTransporterDeliveryTimesError
  ) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.delivery-times:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="max-md:mb-24">
        <FeatureCard className="max-sm:mx-0">
          <div className="px-4 py-6 flex flex-col gap-4 md:p-6 md:gap-6">
            <DeliveryTimesTabsList active="new" />

            <TabsContent value="new" className="mt-4 md:mt-6">
              <DeliveryTimesCreateForm
                control={control}
                shops={shops}
                transporters={filteredTransporters}
                deliveryTimes={deliveryTimes}
              />
            </TabsContent>
          </div>
          <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
            <Button
              variant="outline"
              type="button"
              onClick={handleBack}
              className="font-semibold text-gray-600 max-md:w-full"
            >
              {t('setting.delivery-times:create.actions.back')}
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="max-md:w-full">
              {t('setting.delivery-times:create.actions.submit')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default DeliveryTimesCreateSection;
