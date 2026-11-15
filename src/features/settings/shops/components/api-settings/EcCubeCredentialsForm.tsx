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
import { useEffect, useMemo, useRef } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsEcCubeRequestDto } from '../../dto';
import { useEcCubeCredentialsQuery, useRegisterEcCubeCredentials } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

/**
 * Parse authorization endpoint URL to extract shop domain and admin URL
 * Format: https://<hostname>/<admin-path>/authorize
 * Returns: { shopDomain: string, adminURL: string }
 */
const parseAuthorizationEndpoint = (endpoint: string): { shopDomain: string; adminURL: string } => {
  try {
    const url = new URL(endpoint);
    const shopDomain = url.hostname;
    // Extract path before /authorize
    // e.g., /admin/auth/authorize -> /admin/auth
    let adminURL = url.pathname;
    if (adminURL.endsWith('/authorize')) {
      adminURL = adminURL.slice(0, -'/authorize'.length);
    }
    return { shopDomain, adminURL };
  } catch {
    return { shopDomain: '', adminURL: '' };
  }
};

/**
 * Construct authorization endpoint URL from shop domain and admin URL
 * Format: https://<shopDomain><adminURL>/authorize
 * Returns: string
 */
const constructAuthorizationEndpoint = (shopDomain: string, adminURL: string): string => {
  if (!shopDomain) {
    return '';
  }
  // Ensure adminURL starts with /
  const normalizedAdminURL = adminURL.startsWith('/') ? adminURL : `/${adminURL}`;
  // Ensure adminURL ends with /authorize
  const path = normalizedAdminURL.endsWith('/authorize')
    ? normalizedAdminURL
    : `${normalizedAdminURL}/authorize`;
  return `https://${shopDomain}${path}`;
};

interface EcCubeCredentialsFormType {
  oauth2ClientId: string;
  oauth2ClientSecret: string;
  authorizationEndpoint: string;
  shopDomain: string;
  adminURL: string;
}

interface EcCubeCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const EcCubeCredentialsForm: React.FC<EcCubeCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);
  const { mutateAsync: registerCredentials, isPending: isRegistering } =
    useRegisterEcCubeCredentials();
  const { data: credentials } = useEcCubeCredentialsQuery(custShopCode, true);

  const schema = useMemo(
    () =>
      yup.object().shape({
        oauth2ClientId: yup
          .string()
          .trim()
          .required(t('setting.shops:apiSettings.malls.ecCube.validation.clientId.required')),
        oauth2ClientSecret: yup
          .string()
          .trim()
          .required(t('setting.shops:apiSettings.malls.ecCube.validation.clientSecret.required')),
        authorizationEndpoint: yup
          .string()
          .trim()
          .required(
            t('setting.shops:apiSettings.malls.ecCube.validation.authorizationEndpoint.required'),
          ),
        shopDomain: yup.string().trim().default(''),
        adminURL: yup.string().trim().default(''),
      }),
    [],
  );

  const redirectUrl = `${window.location.origin}${PageDef[PageEnum.SETTINGS_SHOPS_API_EC_CUBE_CALLBACK].path}`;

  const { control, handleSubmit, reset, getValues, watch, setValue } =
    useForm<EcCubeCredentialsFormType>({
      resolver: yupResolver(schema) as unknown as Resolver<EcCubeCredentialsFormType>,
      mode: 'onChange',
      defaultValues: {
        oauth2ClientId: '',
        oauth2ClientSecret: '',
        authorizationEndpoint: '',
        shopDomain: '',
        adminURL: '',
      },
    });

  // Watch authorization endpoint to auto-fill shop domain and admin URL
  const authorizationEndpoint = watch('authorizationEndpoint');
  const shopDomain = watch('shopDomain');
  const adminURL = watch('adminURL');

  // Track previous values to detect manual changes
  const prevAuthorizationEndpointRef = useRef<string>('');
  const prevShopDomainRef = useRef<string>('');
  const prevAdminURLRef = useRef<string>('');

  // When authorization endpoint is manually entered, extract shopDomain and adminURL
  useEffect(() => {
    if (
      authorizationEndpoint &&
      !isAuthenticated &&
      authorizationEndpoint !== prevAuthorizationEndpointRef.current
    ) {
      const parsed = parseAuthorizationEndpoint(authorizationEndpoint);
      if (parsed.shopDomain && parsed.adminURL) {
        // Only update if values are different
        if (parsed.shopDomain !== shopDomain) {
          setValue('shopDomain', parsed.shopDomain, { shouldValidate: false });
          prevShopDomainRef.current = parsed.shopDomain;
        }
        if (parsed.adminURL !== adminURL) {
          setValue('adminURL', parsed.adminURL, { shouldValidate: false });
          prevAdminURLRef.current = parsed.adminURL;
        }
        prevAuthorizationEndpointRef.current = authorizationEndpoint;
      }
    }
  }, [authorizationEndpoint, isAuthenticated, setValue, shopDomain, adminURL]);

  // When shopDomain and adminURL are available, construct and display authorization endpoint
  useEffect(() => {
    if (
      shopDomain &&
      adminURL &&
      !isAuthenticated &&
      (shopDomain !== prevShopDomainRef.current || adminURL !== prevAdminURLRef.current)
    ) {
      const constructed = constructAuthorizationEndpoint(shopDomain, adminURL);
      // Only update if authorizationEndpoint is empty or matches what we would construct
      if (constructed && (authorizationEndpoint === '' || authorizationEndpoint === constructed)) {
        setValue('authorizationEndpoint', constructed, { shouldValidate: false });
        prevAuthorizationEndpointRef.current = constructed;
        prevShopDomainRef.current = shopDomain;
        prevAdminURLRef.current = adminURL;
      }
    }
  }, [shopDomain, adminURL, isAuthenticated, setValue, authorizationEndpoint]);

  // Prefill fields when we got credentials from API (both authenticated and unauthenticated)
  useEffect(() => {
    if (credentials) {
      const shopDomain = credentials.shopDomain || '';
      const adminURL = credentials.adminURL || '';
      // If authorizationEndpoint is not provided but shopDomain and adminURL are available,
      // construct the authorization endpoint
      const authorizationEndpoint =
        credentials.authorizationEndpoint ||
        (shopDomain && adminURL ? constructAuthorizationEndpoint(shopDomain, adminURL) : '');

      reset({
        oauth2ClientId: credentials.oauth2ClientId || '',
        oauth2ClientSecret: credentials.oauth2ClientSecret || '',
        authorizationEndpoint,
        shopDomain,
        adminURL,
      });
    }
  }, [credentials, reset]);

  const startOAuth = async (data: EcCubeCredentialsFormType) => {
    // First, register credentials via API
    const registrationParams: InternalRegisterApiCredentialsEcCubeRequestDto = {
      oauth2RedirectUrl: redirectUrl,
      oauth2ClientId: data.oauth2ClientId,
      oauth2ClientSecret: data.oauth2ClientSecret,
      shopDomain: data.shopDomain,
      adminURL: data.adminURL,
    };

    try {
      await registerCredentials({
        custShopCode,
        params: registrationParams,
      });

      // Store custShopCode for callback step
      sessionStorage.setItem('ecCubeCustShopCode', custShopCode);

      // After successful registration, navigate to authorization endpoint
      const authorizeUrl = new URL(data.authorizationEndpoint);
      authorizeUrl.searchParams.set('response_type', 'code');
      authorizeUrl.searchParams.set('client_id', data.oauth2ClientId);
      authorizeUrl.searchParams.set('redirect_uri', redirectUrl);
      authorizeUrl.searchParams.set('scope', 'read write');
      authorizeUrl.searchParams.set('state', custShopCode);

      window.location.href = authorizeUrl.toString();
    } catch (error) {
      const apiError = error as ApiError;
      if (apiError.errors && apiError.errors.length > 0) {
        const errorMessage = apiError.errors
          .map((e: { error: { message: string } }) => e.error.message)
          .join('\n');
        toast.error(errorMessage);
      } else {
        toast.error(t('setting.shops:apiSettings.authenticate.error'));
      }
    }
  };

  const onSubmit = (data: EcCubeCredentialsFormType) => {
    if (isAuthenticated) return;
    startOAuth(data);
  };

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="p-4 border border-gray-200 mt-4 rounded-md"
      >
        <div className="flex items-center gap-2 mb-6">
          <ApiIntegrationStatusBadge
            apiIntegrationSettingStatus={integrationSettings.apiIntegrationSettingStatus}
          />
          <span className="flex items-center gap-1 font-semibold text-lg">
            {t('setting.shops:apiSettings.sections.authentication')}
            <HintTooltipAuto
              i18nKey="setting.shops:apiSettings.sections.authentication"
              fallbackHintKey="integrationEcCube.apiCredentialsForm"
            />
          </span>
        </div>

        {/* Redirect URL hint (always show) */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2 mb-6">
          <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 whitespace-pre-line">
            {t('setting.shops:apiSettings.malls.ecCube.warning.redirectUrlRequired', {
              redirectUrl,
            })}
          </p>
        </div>

        <div className="space-y-6">
          {/* Client ID */}
          <Controller
            name="oauth2ClientId"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="oauth2ClientId" className="text-base flex items-center gap-1 mb-1">
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.ecCube.fields.clientId.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.ecCube.fields.clientId.label"
                    fallbackHintKey="integrationEcCube.oauth2ClientId"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="oauth2ClientId"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.ecCube.fields.clientId.placeholder',
                  )}
                  className="bg-white"
                  disabled={isAuthenticated}
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />

          {/* Client Secret */}
          <Controller
            name="oauth2ClientSecret"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label
                  htmlFor="oauth2ClientSecret"
                  className="text-base flex items-center gap-1 mb-1"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.ecCube.fields.clientSecret.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.ecCube.fields.clientSecret.label"
                    fallbackHintKey="integrationEcCube.oauth2ClientSecret"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="oauth2ClientSecret"
                  type="text"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.ecCube.fields.clientSecret.placeholder',
                  )}
                  className="bg-white"
                  disabled={isAuthenticated}
                />
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />

          {/* authorization endpoint */}
          <Controller
            name="authorizationEndpoint"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label
                  htmlFor="authorizationEndpoint"
                  className="text-base flex items-center gap-1 mb-1"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.ecCube.fields.authorizationEndpoint.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.ecCube.fields.authorizationEndpoint.label"
                    fallbackHintKey="integrationEcCube.authorizationEndpoint"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="authorizationEndpoint"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.ecCube.fields.authorizationEndpoint.placeholder',
                  )}
                  className="bg-white"
                  disabled={isAuthenticated}
                />
                <p className="text-sm text-gray-500 mt-1">
                  {t('setting.shops:apiSettings.malls.ecCube.fields.authorizationEndpoint.hint')}
                </p>
                {fieldState.error?.message && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </div>
            )}
          />

          {/* shop domain */}
          <Controller
            name="shopDomain"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col">
                <Label htmlFor="shopDomain" className="text-base flex items-center gap-1 mb-1">
                  <span className="inline-flex items-center gap-1">
                    {t('setting.shops:apiSettings.fields.shopDomain.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.fields.shopDomain.label"
                      fallbackHintKey="integrationEcCube.shopDomain"
                    />
                  </span>
                </Label>
                <Input
                  id="shopDomain"
                  value={field.value}
                  readOnly
                  placeholder={t('setting.shops:apiSettings.fields.shopDomain.placeholder')}
                  className="bg-gray-50"
                  disabled={true}
                />
                <p className="text-sm text-gray-500 mt-1">
                  {t('setting.shops:apiSettings.fields.shopDomain.hint')}
                </p>
              </div>
            )}
          />

          {/* admin URL */}
          <Controller
            name="adminURL"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col">
                <Label htmlFor="adminURL" className="text-base flex items-center gap-1 mb-1">
                  <span className="inline-flex items-center gap-1">
                    {t('setting.shops:apiSettings.malls.ecCube.fields.adminUrl.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.malls.ecCube.fields.adminUrl.label"
                      fallbackHintKey="integrationEcCube.adminURL"
                    />
                  </span>
                </Label>
                <Input
                  id="adminURL"
                  value={field.value}
                  readOnly
                  placeholder={t(
                    'setting.shops:apiSettings.malls.ecCube.fields.adminUrl.placeholder',
                  )}
                  className="bg-gray-50"
                  disabled={true}
                />
                <p className="text-sm text-gray-500 mt-1">
                  {t('setting.shops:apiSettings.fields.shopDomain.hint')}
                </p>
              </div>
            )}
          />

          {/* Action */}
          <div className="flex justify-between">
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            <Button
              type="submit"
              size="lg"
              disabled={isAuthenticated || isRegistering}
              onClick={() => {
                // ensure latest values are saved if user clicks the button without submitting form properly
                const values = getValues();
                if (
                  !values.oauth2ClientId ||
                  !values.oauth2ClientSecret ||
                  !values.authorizationEndpoint
                ) {
                  return;
                }
              }}
            >
              {isRegistering
                ? t('setting.shops:apiSettings.authenticate.authenticating')
                : t('setting.shops:apiSettings.authenticate.button')}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
};
