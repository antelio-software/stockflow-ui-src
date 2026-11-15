import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CautionCircleFilledIcon,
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
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsShopifyRequestDto } from '../../dto';
import { useRegisterShopifyCredentials, useShopifyCredentialsQuery } from '../../hooks';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface ShopifyCredentialsFormType {
  adminUrl: string;
  shopDomain: string;
  accessToken: string;
  apiKey: string;
}

const shopifyCredentialsSchema = yup.object().shape({
  shopDomain: yup.string().required(t('setting.shops:apiSettings.validation.shopDomain.required')),
  accessToken: yup
    .string()
    .required(t('setting.shops:apiSettings.validation.accessToken.required')),
  apiKey: yup.string().required(t('setting.shops:apiSettings.validation.apiKey.required')),
});

interface ShopifyCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const ShopifyCredentialsForm: React.FC<ShopifyCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const { data: credentials } = useShopifyCredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegistering } = useRegisterShopifyCredentials();

  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const { control, handleSubmit, reset } = useForm<ShopifyCredentialsFormType>({
    resolver: yupResolver(
      shopifyCredentialsSchema,
    ) as unknown as Resolver<ShopifyCredentialsFormType>,
    mode: 'onChange',
    defaultValues: {
      adminUrl: '',
      shopDomain: '',
      accessToken: '',
      apiKey: '',
    },
  });

  useEffect(() => {
    if (credentials) {
      reset({
        adminUrl: '',
        shopDomain: credentials.shopDomain || '',
        accessToken: credentials.accessToken || '',
        apiKey: credentials.apiKey || '',
      });
    }
  }, [credentials, reset]);

  const onSubmit = (data: ShopifyCredentialsFormType) => {
    const params: InternalRegisterApiCredentialsShopifyRequestDto = {
      shopDomain: data.shopDomain,
      accessToken: data.accessToken,
      apiKey: data.apiKey,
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
            fallbackHintKey="integrationShopify.apiCredentialsForm"
          />
        </span>
      </div>

      <div className="space-y-6">
        {}
        <Controller
          name="adminUrl"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="adminUrl" className="text-base flex items-center gap-1 mb-1">
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.malls.shopify.fields.adminUrl.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.shopify.fields.adminUrl.label"
                    fallbackHintKey="integrationShopify.shopDomain"
                  />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="adminUrl"
                type="password"
                value={field.value}
                startAdornment="https://"
                startAdornmentVariant="addon"
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t(
                  'setting.shops:apiSettings.malls.shopify.fields.adminUrl.placeholder',
                )}
                className="bg-white"
                disabled={isAuthenticated}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t('setting.shops:apiSettings.malls.shopify.fields.adminUrl.hint')}
              </p>
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* Shop Domain */}
        <Controller
          name="shopDomain"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="shopDomain" className="text-base flex items-center gap-1 mb-1">
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.fields.shopDomain.label')}
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shopDomain"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t('setting.shops:apiSettings.fields.shopDomain.placeholder')}
                className="bg-white"
                disabled={isAuthenticated}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t('setting.shops:apiSettings.fields.shopDomain.hint')}
              </p>
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* Access Token */}
        <Controller
          name="accessToken"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="accessToken" className="text-base flex items-center gap-1 mb-1">
                <Badge size="sm">{t('common:required')}</Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.fields.accessToken.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.fields.accessToken.label"
                    fallbackHintKey="integrationShopifyV1.accessToken"
                  />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="accessToken"
                type="password"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t('setting.shops:apiSettings.fields.accessToken.placeholder')}
                className="bg-white"
                disabled={isAuthenticated}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* API Key */}
        <Controller
          name="apiKey"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="apiKey" className="text-base flex items-center gap-1 mb-1">
                <Badge size="sm">{t('common:required')}</Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.fields.apiKey.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.fields.apiKey.label"
                    fallbackHintKey="integrationShopifyV1.apiKey"
                  />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="apiKey"
                type="password"
                value={field.value}
                startAdornment="shpat_"
                startAdornmentVariant="addon"
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t('setting.shops:apiSettings.fields.apiKey.placeholder')}
                className="bg-white"
                disabled={isAuthenticated}
              />
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* Warning message for authenticated state */}
        {isAuthenticated && (
          <div className="bg-white border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm">
              {t('setting.shops:apiSettings.malls.shopify.warning.cannotModify')}
            </p>
          </div>
        )}

        {/* Register Button */}
        {!isAuthenticated && (
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={isRegistering}>
              {isRegistering
                ? t('setting.shops:apiSettings.authenticate.authenticating')
                : t('setting.shops:apiSettings.authenticate.button')}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
};
