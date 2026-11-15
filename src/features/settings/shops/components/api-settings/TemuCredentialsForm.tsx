import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Button, Input, Label, toast } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsTemuRequestDto } from '../../dto';
import {
  type TemuCredentialsFormType,
  defaultTemuCredentialsFormValues,
  temuCredentialsSchema,
} from '../../form';
import { useRegisterTemuCredentials, useTemuCredentialsQuery } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface TemuCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const TemuCredentialsForm: React.FC<TemuCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const { data: credentials } = useTemuCredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegistering } = useRegisterTemuCredentials();

  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const schema = useMemo(() => temuCredentialsSchema(t), []);

  const { control, handleSubmit, reset } = useForm<TemuCredentialsFormType>({
    resolver: yupResolver(schema) as unknown as Resolver<TemuCredentialsFormType>,
    mode: 'onChange',
    defaultValues: defaultTemuCredentialsFormValues,
  });

  useEffect(() => {
    if (credentials) {
      reset({
        accessToken: credentials.accessToken || '',
      });
    }
  }, [credentials, reset]);

  const onSubmit = (data: TemuCredentialsFormType) => {
    const params: InternalRegisterApiCredentialsTemuRequestDto = {
      accessToken: data.accessToken,
    };

    registerCredentials(
      { custShopCode, params },
      {
        onSuccess: () => {
          toast.success(t('setting.shops:apiSettings.authenticate.success'));
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors
              .map((e: { error: { message: string } }) => e.error.message)
              .join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:apiSettings.authenticate.error'));
          }
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-4 border border-gray-200 mt-4 rounded-md">
      <div className="flex items-center gap-2 mb-6">
        <ApiIntegrationStatusBadge
          apiIntegrationSettingStatus={integrationSettings.apiIntegrationSettingStatus}
        />
        <span className="flex items-center gap-1 font-semibold text-lg">
          {t('setting.shops:apiSettings.sections.authentication')}
          <HintTooltipAuto
            i18nKey="setting.shops:apiSettings.sections.authentication"
            fallbackHintKey="integrationTemu.apiCredentialsForm"
          />
        </span>
      </div>

      <div className="space-y-6">
        {/* Access Token */}
        <Controller
          name="accessToken"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="accessToken" className="text-base flex items-center gap-1 mb-1">
                <Badge size="sm">{t('common:required')}</Badge>
                {t('setting.shops:apiSettings.malls.temu.fields.accessToken.label')}
                <HintTooltipAuto
                  i18nKey="setting.shops:apiSettings.malls.temu.fields.accessToken.label"
                  fallbackHintKey="integrationTemu.accessToken"
                />
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="accessToken"
                type="password"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t(
                  'setting.shops:apiSettings.malls.temu.fields.accessToken.placeholder',
                )}
                className="bg-white"
              />
              <p className="mt-2 text-sm text-gray-500 whitespace-pre-line">
                {t('setting.shops:apiSettings.malls.temu.fields.accessToken.description')}
              </p>
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
          <Button type="submit" size="lg" disabled={isRegistering}>
            {isRegistering
              ? t('setting.shops:apiSettings.authenticate.authenticating')
              : t('setting.shops:apiSettings.authenticate.button')}
          </Button>
        </div>
      </div>
    </form>
  );
};
