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
import { usePaymentMethods } from '../../../../../shared/systemMasters/hooks';
import { useAllShops } from '../../../shops/hooks';
import {
  type PaymentMethodsCreateFormValues,
  defaultPaymentMethodsCreateFormValues,
  paymentMethodsCreateFormSchema,
} from '../../form';
import { useCreatePaymentMethodsMutation } from '../../hooks';
import { PaymentMethodsTabsList } from '../PaymentMethodsTabsList';
import { PaymentMethodsCreateForm } from './PaymentMethodsCreateForm';

const PaymentMethodsCreateSection: React.FC = () => {
  const navigate = useNavigate();
  const { mutateAsync: createPaymentMethods, isPending } = useCreatePaymentMethodsMutation();
  const { shops, isLoading: isLoadingShops, isError: isShopError } = useAllShops();
  const { paymentMethods, isPaymentMethodsLoading, isPaymentMethodsError } = usePaymentMethods();

  const { control, handleSubmit } = useForm<PaymentMethodsCreateFormValues>({
    resolver: yupResolver(
      paymentMethodsCreateFormSchema(t),
    ) as Resolver<PaymentMethodsCreateFormValues>,
    defaultValues: defaultPaymentMethodsCreateFormValues,
    mode: 'onChange',
  });

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_PAYMENT_METHODS].path });
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_PAYMENT_METHODS].path });
    }
  };

  const onSubmit: SubmitHandler<PaymentMethodsCreateFormValues> = async (data) => {
    try {
      await createPaymentMethods({
        custShopCode: data.custShopCode,
        paymentMethodNameFrom: data.paymentMethodNameFrom.trim(),
        paymentMethodCodeTo: data.paymentMethodCodeTo,
      });
      toast.success(t('setting.payment-methods:create.toast.success'));
      handleBack();
    } catch (_error) {
      toast.error(t('setting.payment-methods:create.toast.failed'));
    }
  };

  const onError = () => {
    toast.error(t('setting.payment-methods:create.toast.failed'));
  };

  if (isLoadingShops || isPaymentMethodsLoading) {
    return <Loading />;
  }

  if (isShopError || isPaymentMethodsError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.payment-methods:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="max-md:mb-24">
        <FeatureCard className="max-sm:mx-0">
          <div className="px-4 py-6 md:p-6 flex flex-col gap-6">
            <PaymentMethodsTabsList active="new" />

            <TabsContent value="new">
              <PaymentMethodsCreateForm
                control={control}
                shops={shops}
                paymentMethods={paymentMethods}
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
              {t('setting.payment-methods:create.actions.back')}
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="max-md:w-full">
              {t('setting.payment-methods:create.actions.submit')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default PaymentMethodsCreateSection;
