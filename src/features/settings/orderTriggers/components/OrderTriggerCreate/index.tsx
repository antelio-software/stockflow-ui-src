import { yupResolver } from '@hookform/resolvers/yup';
import {
  Accordion,
  Button,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { type Resolver, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../../shared/constants/ui';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import { isApiError } from '../../../../../utils/axiosUtil';
import { useAllShops } from '../../../shops/hooks';
import type { OrderTriggerEditFormType } from '../../form';
import { defaultOrderTriggerEditFormValues, orderTriggerEditSchema } from '../../form';
import {
  getOrderTriggersListQueryOptions,
  useActionsQuery,
  useConditionConcatTypesQuery,
  useConditionsQuery,
  useCreateOrderTrigger,
  useSubjectsQuery,
} from '../../hooks';
import { toOrderTriggerRequestDto } from '../../orderTriggerMapper';
import { OrderTriggersTabsList } from '../OrderTriggersTabsList';
import OrderTriggerCreateActionsSection from './OrderTriggerCreateActionsSection';
import OrderTriggerCreateBasicInfoSection from './OrderTriggerCreateBasicInfoSection';
import OrderTriggerCreateConditionsSection from './OrderTriggerCreateConditionsSection';
import OrderTriggerCreateEffectivePeriodSection from './OrderTriggerCreateEffectivePeriodSection';

const OrderTriggerCreate: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createDefaultValues: OrderTriggerEditFormType = {
    ...defaultOrderTriggerEditFormValues,
    triggerConditions: [{ subjectNameSys: '', compareValue: '', conditionNameSys: '' }],
    triggerActions: [{ actionNameSys: '', updateValue: '' }],
  };

  const { shops, isLoading: isLoadingShops } = useAllShops();

  const { data: conditionConcatTypes } = useConditionConcatTypesQuery();
  const { data: conditions } = useConditionsQuery();
  const { data: subjects } = useSubjectsQuery();
  const { data: actions } = useActionsQuery();

  const { control, handleSubmit, setValue, watch } = useForm<OrderTriggerEditFormType>({
    resolver: yupResolver(
      orderTriggerEditSchema(t),
    ) as unknown as Resolver<OrderTriggerEditFormType>,
    defaultValues: createDefaultValues,
    mode: 'onSubmit',
  });

  const enableEffectivePeriod = watch('enableEffectivePeriod');

  const { mutateAsync: createTrigger, isPending: isCreating } = useCreateOrderTrigger();

  const onSubmit = async (formData: OrderTriggerEditFormType) => {
    const requestBody = toOrderTriggerRequestDto(formData);

    try {
      await createTrigger(requestBody);

      const listParams = {
        offset: 0,
        limit: DEFAULT_LIMIT,
        custShopCode: undefined,
      };
      await queryClient.fetchQuery(getOrderTriggersListQueryOptions(listParams));

      toast.success(t('setting.order-triggers:createForm.success'));
      navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
    } catch (error) {
      if (isApiError(error) && error.errors && error.errors.length > 0) {
        const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
        toast.error(detailedMessage);
        return;
      }
      toast.error(t('setting.order-triggers:createForm.error'));
    }
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path });
    }
  };

  if (isLoadingShops) {
    return <Loading />;
  }

  if (!conditionConcatTypes || !conditions || !subjects || !actions) {
    return <Loading />;
  }

  return (
    <Tabs value="create" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
        <FeatureCard className="max-md:mx-0">
          <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
            <OrderTriggersTabsList active="create" />

            <TabsContent value="create">
              <div className="space-y-0">
                <OrderTriggerCreateBasicInfoSection
                  control={control}
                  shops={shops}
                  conditionConcatTypes={conditionConcatTypes}
                />

                <div className="border-t border-gray-200 my-6" />

                <OrderTriggerCreateEffectivePeriodSection
                  control={control}
                  enableEffectivePeriod={enableEffectivePeriod}
                  onToggleSwitch={(checked) => {
                    setValue('enableEffectivePeriod', checked);
                  }}
                />

                <div className="border-t border-gray-200 my-6" />

                <Accordion type="multiple" defaultValue={['conditions', 'actions']}>
                  <OrderTriggerCreateConditionsSection
                    control={control}
                    setValue={setValue}
                    conditions={conditions}
                    subjects={subjects}
                  />

                  <OrderTriggerCreateActionsSection
                    control={control}
                    setValue={setValue}
                    actions={actions}
                  />
                </Accordion>
              </div>
            </TabsContent>
          </div>
          <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
            <Button
              variant="outline"
              type="button"
              onClick={handleCancel}
              className="font-semibold text-gray-600 max-md:w-full"
            >
              &lt; {t('common:back')}
            </Button>
            <Button type="submit" size="lg" disabled={isCreating} className="max-md:w-full">
              {isCreating ? t('common:saving') : t('common:save')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default OrderTriggerCreate;
