import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  NavigatePreviousIcon,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import { useCreateEcCustomerMutation, useEcCustomerIdAutoNumberingQuery } from '../../hooks';
import { DeliveriesTabsList } from '../DeliveriesTabsList';
import {
  type CreateEcCustomerFormType,
  createEcCustomerSchema,
  defaultCreateEcCustomerFormValues,
} from '../form';
import { DeliveriesCreateForm } from './DeliveriesCreateForm';

const DeliveriesCreateSection: React.FC = () => {
  const navigate = useNavigate();
  const { mutateAsync: createEcCustomer, isPending } = useCreateEcCustomerMutation();
  const { data: idAutoNumbering, isLoading: isLoadingIdAutoNumbering } =
    useEcCustomerIdAutoNumberingQuery();

  const { control, handleSubmit, setValue } = useForm<CreateEcCustomerFormType>({
    resolver: yupResolver(createEcCustomerSchema(t)) as Resolver<CreateEcCustomerFormType>,
    defaultValues: defaultCreateEcCustomerFormValues,
    mode: 'onChange',
  });

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES].path });
      return;
    }
    if (value === 'bulk') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES_BULK].path });
    }
  };

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERIES].path });
  };

  const trimOrUndefined = (value?: string) => {
    const trimmed = value?.trim() ?? '';
    return trimmed.length > 0 ? trimmed : undefined;
  };

  const trimOrEmpty = (value?: string) => {
    return value?.trim() ?? '';
  };

  const onSubmit: SubmitHandler<CreateEcCustomerFormType> = async (data) => {
    try {
      await createEcCustomer({
        ecCustomerCode: trimOrUndefined(data.ecCustomerCode),
        name: data.name.trim(),
        namePhonetic: trimOrEmpty(data.namePhonetic),
        zipCode: data.zipCode.trim(),
        prefName: data.prefName,
        address1: data.address1.trim(),
        address2: trimOrEmpty(data.address2),
        address3: trimOrEmpty(data.address3),
        phone: data.phone.trim(),
        eMail: trimOrUndefined(data.eMail),
        memo: trimOrEmpty(data.memo),
      });
      toast.success(t('setting.deliveries:create.toast.success'));
      handleBack();
    } catch (_error) {
      toast.error(t('setting.deliveries:create.toast.failed'));
    }
  };

  const onError = () => {
    toast.error(t('setting.deliveries:create.toast.failed'));
  };

  if (isLoadingIdAutoNumbering) {
    return <Loading />;
  }

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="max-md:mb-24">
        <FeatureCard className="max-md:mx-0">
          <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
            <DeliveriesTabsList active="new" />

            <TabsContent value="new">
              <DeliveriesCreateForm
                control={control}
                setValue={setValue}
                showEcCustomerCode={!idAutoNumbering?.enableIdAutoNumbering}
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
              <NavigatePreviousIcon className="mr-1 h-4 w-4" />
              {t('setting.deliveries:create.actions.back')}
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="px-6 max-md:w-full">
              {t('setting.deliveries:create.actions.submit')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default DeliveriesCreateSection;
