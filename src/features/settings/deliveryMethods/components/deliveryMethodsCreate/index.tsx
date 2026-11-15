import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Tabs, TabsContent, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import { useAllShops } from '../../../shops/hooks';
import { useTransportersAllQuery } from '../../../transporters/hooks';
import {
  type DeliveryMethodsCreateFormValues,
  createDeliveryMethodsCreateSchema,
} from '../../form';
import { useCreateDeliveryMethodsMutation } from '../../hooks';
import { DeliveryMethodsTabsList } from '../DeliveryMethodsTabsList';
import { DeliveryMethodsCreateForm } from './DeliveryMethodsCreateForm';

const DeliveryMethodsCreateSection: React.FC = () => {
  const navigate = useNavigate();
  const { mutateAsync: createDeliveryMethods, isPending } = useCreateDeliveryMethodsMutation();
  const { shops, isLoading: isLoadingShops, isError: isShopError } = useAllShops();
  const {
    data: transportersData,
    isLoading: isLoadingTransporters,
    isError: isTransportersError,
  } = useTransportersAllQuery();

  const deliveryMethodsCreateSchema = createDeliveryMethodsCreateSchema(t);

  const { control, handleSubmit } = useForm<DeliveryMethodsCreateFormValues>({
    resolver: yupResolver(deliveryMethodsCreateSchema) as Resolver<DeliveryMethodsCreateFormValues>,
    defaultValues: {
      custShopCode: '',
      transporterNameFrom: '',
      transporterCodeTo: '',
    },
    mode: 'onChange',
  });

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS].path });
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS].path });
    }
  };

  const onSubmit: SubmitHandler<DeliveryMethodsCreateFormValues> = async (data) => {
    try {
      await createDeliveryMethods({
        custShopCode: data.custShopCode,
        transporterNameFrom: data.transporterNameFrom.trim() || undefined,
        transporterCodeTo: data.transporterCodeTo,
      });
      toast.success(t('setting.delivery-methods:create.toast.success'));
      handleBack();
    } catch (_error) {
      toast.error(t('setting.delivery-methods:create.toast.failed'));
    }
  };

  const onError = () => {
    toast.error(t('setting.delivery-methods:create.toast.failed'));
  };

  if (isLoadingShops || isLoadingTransporters) {
    return <Loading />;
  }

  if (isShopError || isTransportersError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.delivery-methods:error.loadFailed')}</p>
      </div>
    );
  }

  const transporters = transportersData ?? [];

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="max-md:mb-24">
        <FeatureCard className="max-md:mx-3">
          <div className="p-3 flex flex-col gap-4 md:p-6 md:gap-6">
            <DeliveryMethodsTabsList active="new" />

            <TabsContent value="new">
              <DeliveryMethodsCreateForm
                control={control}
                shops={shops}
                transporters={transporters}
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
              {t('setting.delivery-methods:create.actions.back')}
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="max-md:w-full">
              {t('setting.delivery-methods:create.actions.submit')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default DeliveryMethodsCreateSection;
