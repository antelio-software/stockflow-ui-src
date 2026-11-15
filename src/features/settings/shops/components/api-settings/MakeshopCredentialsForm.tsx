import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CautionCircleFilledIcon,
  InfoCircleFilledIcon,
  Input,
  Label,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import type { InternalRegisterApiCredentialsMakeshopV2RequestDto } from '../../dto';
import { useMakeshopV2CredentialsQuery, useRegisterMakeshopV2Credentials } from '../../hooks';

interface MakeshopCredentialsFormType {
  shopId: string;
}

const makeshopCredentialsSchema = yup.object().shape({
  shopId: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.makeshop.validation.shopId.required')),
});

interface MakeshopCredentialsFormProps {
  custShopCode: string;
}

export const MakeshopCredentialsForm: React.FC<MakeshopCredentialsFormProps> = ({
  custShopCode,
}) => {
  const { data: credentials } = useMakeshopV2CredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegistering } =
    useRegisterMakeshopV2Credentials();

  const hasBearerToken = !!credentials?.hasBearerToken;

  const isShopIdDisabled = hasBearerToken;

  const { control, handleSubmit, reset } = useForm<MakeshopCredentialsFormType>({
    resolver: yupResolver(
      makeshopCredentialsSchema,
    ) as unknown as Resolver<MakeshopCredentialsFormType>,
    mode: 'onChange',
    defaultValues: {
      shopId: '',
    },
  });

  useEffect(() => {
    if (credentials?.shopId && !hasBearerToken) {
      reset({ shopId: credentials.shopId });
    }
  }, [credentials, hasBearerToken, reset]);

  const onSubmit = (data: MakeshopCredentialsFormType) => {
    const params: InternalRegisterApiCredentialsMakeshopV2RequestDto = {
      shopId: data.shopId,
    };

    registerCredentials(
      { custShopCode, params },
      {
        onSuccess: () => {
          toast.success(t('setting.shops:apiSettings.settings.success'));
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors
              .map((e: { error: { message: string } }) => e.error.message)
              .join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:apiSettings.settings.error'));
          }
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-4 border border-gray-200 mt-4 rounded-md">
      <div className="flex items-center gap-2 mb-6">
        <span className="flex items-center gap-1 font-semibold text-lg">
          {t('setting.shops:apiSettings.sections.authentication')}
          <HintTooltipAuto
            i18nKey="setting.shops:apiSettings.sections.authentication"
            fallbackHintKey="integrationMakeshop.apiCredentialsForm"
          />
        </span>
      </div>

      <div className="space-y-6">
        {}
        {hasBearerToken ? (
          <div className="bg-white border border-blue-200 rounded-lg p-3 flex items-start gap-2">
            <InfoCircleFilledIcon className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm">
              {t('setting.shops:apiSettings.malls.makeshop.info.apiLinked')}
            </p>
          </div>
        ) : (
          <div className="bg-white border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm">
              {t('setting.shops:apiSettings.malls.makeshop.warning.apiRequired')}
            </p>
          </div>
        )}

        {}
        <Controller
          name="shopId"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="shopId" className="text-base flex items-center gap-1 mb-1">
                <Badge size="sm">{t('common:required')}</Badge>
                {t('setting.shops:apiSettings.malls.makeshop.fields.shopId.label')}
                <HintTooltipAuto
                  i18nKey="setting.shops:apiSettings.malls.makeshop.fields.shopId.label"
                  fallbackHintKey="integrationMakeshop.shopId"
                />
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shopId"
                value={credentials?.shopId ? credentials.shopId : field.value}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t(
                  'setting.shops:apiSettings.malls.makeshop.fields.shopId.placeholder',
                )}
                className="bg-white"
                disabled={isShopIdDisabled}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />
        {}
        {!isShopIdDisabled && (
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={isRegistering}>
              {isRegistering ? 'Saving...' : 'Save'}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
};
