import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  InlineNotification,
  Input,
  Label,
  Switch,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type {
  InternalAuthenticateEcforceRequestDto,
  InternalRegisterApiCredentialsEcforceRequestDto,
} from '../../dto';
import {
  useAuthenticateEcforce,
  useEcforceCredentialsQuery,
  useRegisterEcforceCredentials,
} from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface EcforceCredentialsFormType {
  isEcforceAccounts: boolean;
  shopDomain: string;
  eMail: string;
  password: string;
  authenticationToken: string;
}

interface EcforceCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

const ECFORCE_DOMAIN_SUFFIX = '.ec-force.com';
const ECFORCE_SUBDOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

const toEcforceSubdomain = (shopDomain: string): string => {
  const trimmed = shopDomain.trim().replace(/^https?:\/\//i, '');
  const hostname = trimmed.split('/')[0] ?? '';

  if (hostname.toLowerCase().endsWith(ECFORCE_DOMAIN_SUFFIX)) {
    return hostname.slice(0, -ECFORCE_DOMAIN_SUFFIX.length);
  }

  return hostname;
};

const toEcforceDomain = (shopDomain: string): string => {
  const subdomain = toEcforceSubdomain(shopDomain);

  return subdomain ? `${subdomain}${ECFORCE_DOMAIN_SUFFIX}` : '';
};

export const EcforceCredentialsForm: React.FC<EcforceCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const { mutate: registerCredentials, isPending: isRegistering } = useRegisterEcforceCredentials();
  const { mutate: authenticateEcforce, isPending: isAuthenticatingEcforce } =
    useAuthenticateEcforce();
  const { data: ecforceCredentials } = useEcforceCredentialsQuery(custShopCode);

  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);
  const schema = useMemo(
    () =>
      yup.object().shape({
        isEcforceAccounts: yup.boolean().required(),
        shopDomain: yup
          .string()
          .trim()
          .required(t('setting.shops:apiSettings.validation.shopDomain.required'))
          .test(
            'ecforce-shop-domain-format',
            t('setting.shops:apiSettings.malls.ecforce.validation.shopDomain.invalid'),
            (value) => {
              if (value == null || value.trim() === '') {
                return true;
              }
              return ECFORCE_SUBDOMAIN_REGEX.test(toEcforceSubdomain(value));
            },
          ),
        eMail: yup
          .string()
          .when('isEcforceAccounts', ([isEcforceAccounts], s) =>
            isEcforceAccounts
              ? s.optional()
              : s.required(t('setting.shops:apiSettings.malls.ecforce.validation.email.required')),
          ),
        password: yup
          .string()
          .when('isEcforceAccounts', ([isEcforceAccounts], s) =>
            isEcforceAccounts
              ? s.optional()
              : s.required(
                  t('setting.shops:apiSettings.malls.ecforce.validation.password.required'),
                ),
          ),
        authenticationToken: yup
          .string()
          .when('isEcforceAccounts', ([isEcforceAccounts], s) =>
            isEcforceAccounts
              ? s.required(t('setting.shops:apiSettings.validation.authenticationToken.required'))
              : s.optional(),
          ),
      }),
    [],
  );

  const { control, handleSubmit, watch } = useForm<EcforceCredentialsFormType>({
    resolver: yupResolver(schema) as unknown as Resolver<EcforceCredentialsFormType>,
    mode: 'onChange',
    defaultValues: {
      isEcforceAccounts: true,
      shopDomain: '',
      eMail: '',
      password: '',
      authenticationToken: '',
    },
  });
  const isEcforceAccounts = watch('isEcforceAccounts');
  const isSubmitting = isRegistering || isAuthenticatingEcforce;

  const onSubmit = (data: EcforceCredentialsFormType) => {
    const normalizedShopDomain = toEcforceDomain(data.shopDomain);

    if (data.isEcforceAccounts) {
      const params: InternalRegisterApiCredentialsEcforceRequestDto = {
        shopDomain: normalizedShopDomain,
        authenticationToken: data.authenticationToken,
      };
      registerCredentials(
        { custShopCode, params },
        {
          onSuccess: () => {
            toast.success(t('setting.shops:apiSettings.authenticate.success'));
          },
          onError: (error: ApiError) => {
            if (error.message != null) {
              toast.error(error.message);
            } else {
              toast.error(t('setting.shops:apiSettings.authenticate.error'));
            }
          },
        },
      );
    } else {
      const params: InternalAuthenticateEcforceRequestDto = {
        shopDomain: normalizedShopDomain,
        eMail: data.eMail,
        password: data.password,
      };
      authenticateEcforce(
        { custShopCode, params },
        {
          onSuccess: () => {
            toast.success(t('setting.shops:apiSettings.authenticate.success'));
          },
          onError: (error: ApiError) => {
            if (error.message != null) {
              toast.error(error.message);
            } else {
              toast.error(t('setting.shops:apiSettings.authenticate.error'));
            }
          },
        },
      );
    }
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
            fallbackHintKey="integrationEcforce.apiCredentialsForm"
          />
        </span>
      </div>

      {isAuthenticated ? (
        <div className="space-y-6">
          <div className="flex flex-col">
            <Label
              htmlFor="authenticatedShopDomain"
              className="text-base flex items-center gap-1 mb-1"
            >
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.malls.ecforce.fields.shopDomain.label')}
                <HintTooltipAuto
                  i18nKey="setting.shops:apiSettings.malls.ecforce.fields.shopDomain.label"
                  fallbackHintKey="integrationEcforce.shopDomain"
                />
              </span>
            </Label>
            <Input
              id="authenticatedShopDomain"
              endAdornment={ECFORCE_DOMAIN_SUFFIX}
              endAdornmentVariant="addon"
              value={toEcforceSubdomain(ecforceCredentials?.shopDomain ?? '')}
              disabled
              className="bg-gray-100"
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="authenticatedToken" className="text-base flex items-center gap-1 mb-1">
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.fields.authenticationToken.label')}
                <HintTooltipAuto i18nKey="setting.shops:apiSettings.fields.authenticationToken.label" />
              </span>
            </Label>
            <Input
              id="authenticatedToken"
              type="password"
              value={ecforceCredentials?.authenticationToken ?? ''}
              disabled
              className="bg-gray-100"
            />
          </div>

          <div className="flex flex-col">
            <Label htmlFor="locationCode" className="text-base flex items-center gap-1 mb-1">
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.malls.ecforce.fields.locationCode.label')}
                <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.ecforce.fields.locationCode.label" />
              </span>
            </Label>
            <Input
              id="locationCode"
              value={ecforceCredentials?.stockLocationCode ?? ''}
              disabled
              className="bg-gray-100"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <InlineNotification
            variant="negative"
            title=""
            message={t('setting.shops:apiSettings.malls.ecforce.warning.hint')}
            className="mt-2 text-gray-500"
          />

          <Controller
            name="isEcforceAccounts"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Switch
                  id="isEcforceAccounts"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label htmlFor="isEcforceAccounts" className="text-base font-semibold">
                  <span className="inline-flex items-center gap-1">
                    {t('setting.shops:apiSettings.malls.ecforce.fields.isEcforceAccounts')}
                    <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.ecforce.fields.isEcforceAccounts" />
                  </span>
                </Label>
              </div>
            )}
          />

          <Controller
            name="shopDomain"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="shopDomain" className="text-base flex items-center gap-1 mb-1">
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.ecforce.fields.shopDomain.label')}
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shopDomain"
                  value={field.value}
                  onChange={(e) => field.onChange(toEcforceSubdomain(e.target.value))}
                  endAdornment={ECFORCE_DOMAIN_SUFFIX}
                  endAdornmentVariant="addon"
                  placeholder={t(
                    'setting.shops:apiSettings.malls.ecforce.fields.shopDomain.placeholder',
                  )}
                  className="bg-white"
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
                <p className="text-sm text-gray-500 mt-2">
                  {t('setting.shops:apiSettings.malls.ecforce.fields.shopDomain.hint')}
                </p>
                <p className="text-sm text-gray-500 mt-0">
                  {t('setting.shops:apiSettings.malls.ecforce.fields.shopDomain.hint2')}
                </p>
              </div>
            )}
          />

          {isEcforceAccounts ? (
            <div className="space-y-6">
              <Controller
                name="authenticationToken"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label
                      htmlFor="authenticationToken"
                      className="text-base flex items-center gap-1 mb-1"
                    >
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('setting.shops:apiSettings.fields.authenticationToken.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="authenticationToken"
                      type="password"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t(
                        'setting.shops:apiSettings.fields.authenticationToken.placeholder',
                      )}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />
            </div>
          ) : (
            <div className="space-y-6">
              <Controller
                name="eMail"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label htmlFor="eMail" className="text-base flex items-center gap-1 mb-1">
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('setting.shops:apiSettings.malls.ecforce.fields.email.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="eMail"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t(
                        'setting.shops:apiSettings.malls.ecforce.fields.email.placeholder',
                      )}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label htmlFor="password" className="text-base flex items-center gap-1 mb-1">
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('setting.shops:apiSettings.malls.ecforce.fields.password.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="password"
                      type="password"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t(
                        'setting.shops:apiSettings.malls.ecforce.fields.password.placeholder',
                      )}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex mt-6 justify-between">
        <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
        <Button type="submit" size="lg" disabled={isSubmitting || isAuthenticated}>
          {isSubmitting
            ? t('setting.shops:apiSettings.authenticate.authenticating')
            : t('setting.shops:apiSettings.authenticate.button')}
        </Button>
      </div>
    </form>
  );
};
