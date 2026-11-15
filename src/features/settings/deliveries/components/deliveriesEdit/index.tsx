import { yupResolver } from '@hookform/resolvers/yup';
import { Button, NavigatePreviousIcon, toast } from '@acme/design-system';
import { useNavigate, useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect } from 'react';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { JP_PREFECTURES } from '../../../../../shared/constants/ui';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import { useEcCustomerDetailQuery, useUpdateEcCustomerMutation } from '../../hooks';
import {
  type UpdateEcCustomerFormType,
  defaultUpdateEcCustomerFormValues,
  updateEcCustomerSchema,
} from '../form';
import { DeliveriesEditForm } from './DeliveriesEditForm';

const DeliveriesEditSection: React.FC = () => {
  const navigate = useNavigate();
  const { ecCustomerCode } = useParams({ strict: false }) as { ecCustomerCode: string };

  const { data: detail, isLoading, isError } = useEcCustomerDetailQuery(ecCustomerCode);
  const { mutateAsync: updateEcCustomer, isPending } = useUpdateEcCustomerMutation();

  const { control, handleSubmit, reset, setValue, clearErrors } = useForm<UpdateEcCustomerFormType>(
    {
      resolver: yupResolver(updateEcCustomerSchema(t)) as Resolver<UpdateEcCustomerFormType>,
      defaultValues: defaultUpdateEcCustomerFormValues,
      mode: 'onChange',
    },
  );

  useEffect(() => {
    if (!detail) return;
    const normalize = (value?: string | null) => value ?? '';
    const normalizePrefName = (value?: string | null) => {
      const trimmed = normalize(value).trim();
      return JP_PREFECTURES.includes(trimmed) ? trimmed : '';
    };

    const normalizedPrefName = normalizePrefName(detail.prefName);

    reset({
      ecCustomerCode: detail.ecCustomerCode ?? '',
      name: detail.name ?? '',
      namePhonetic: normalize(detail.namePhonetic),
      zipCode: detail.zipCode ?? '',
      prefName: normalizedPrefName,
      address1: detail.address1 ?? '',
      address2: normalize(detail.address2),
      address3: normalize(detail.address3),
      phone: detail.phone ?? '',
      eMail: normalize(detail.eMail),
      memo: normalize(detail.memo),
      updateDateTime: detail.updateDateTime ?? '',
    });
    requestAnimationFrame(() => {
      setValue('prefName', normalizedPrefName, {
        shouldValidate: false,
        shouldDirty: false,
        shouldTouch: false,
      });
      clearErrors();
    });
  }, [detail, reset, setValue, clearErrors]);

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

  const onSubmit: SubmitHandler<UpdateEcCustomerFormType> = async (formData) => {
    try {
      await updateEcCustomer({
        ecCustomerCode,
        payload: {
          name: formData.name.trim(),
          namePhonetic: trimOrUndefined(formData.namePhonetic),
          zipCode: formData.zipCode.trim(),
          prefName: formData.prefName,
          address1: formData.address1.trim(),
          address2: trimOrEmpty(formData.address2),
          address3: trimOrEmpty(formData.address3),
          phone: formData.phone.trim(),
          eMail: trimOrUndefined(formData.eMail),
          memo: trimOrEmpty(formData.memo),
          updateDateTime: formData.updateDateTime,
        },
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

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !detail) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.deliveries:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="max-md:mb-24">
      <FeatureCard className="max-md:mx-0">
        <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
          <DeliveriesEditForm control={control} />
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
          <Button type="submit" size="lg" disabled={isPending} className="max-md:w-full">
            {t('setting.deliveries:create.actions.submit')}
          </Button>
        </FeatureCardFooter>
      </FeatureCard>
    </form>
  );
};

export default DeliveriesEditSection;
