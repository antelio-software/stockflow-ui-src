import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CautionCircleFilledIcon,
  Input,
  Label,
  LoaderCircleIcon,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { ApiDef } from '../../../../../shared/constants/apiDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { SHOPIFY_V2_REDIRECT_BASE_URL } from '../../../../../utils/axiosUtil';
import { useAuth } from '../../../../auth/hooks';
import type { ApiIntegrationSettings } from '../../api-integration-settings';
import { useRefreshShopifyV2Billing, useShopifyV2CredentialsQuery } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface ShopifyV2CredentialsFormType {
  shopDomain: string;
}

const shopifyV2CredentialsSchema = yup.object().shape({
  shopDomain: yup.string().required(t('setting.shops:apiSettings.validation.shopDomain.required')),
});

interface ShopifyV2CredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const ShopifyV2CredentialsForm: React.FC<ShopifyV2CredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const { data: credentials, status: credentialsQueryStatus } =
    useShopifyV2CredentialsQuery(custShopCode);
  const authToastStorageKey = 'shopifyV2AuthToastPending';
  const { mutate: refreshBilling, isPending: isRefreshingBilling } = useRefreshShopifyV2Billing();
  const isOAuthConnected = credentials?.oauthConnected ?? false;
  const isBillingEnabled = credentials?.billingEnabled ?? false;
  const billingStatus = credentials?.billingPurchaseStatus ?? null;
  const isBillingActive = billingStatus === 'ACTIVE';
  const billingDisplayName = credentials?.billingPurchaseName ?? '-';
  const billingPurchasedAtDisplay = (() => {
    if (credentials?.billingPurchasedAt == null) {
      return '-';
    }
    const purchasedAt = new Date(credentials.billingPurchasedAt);
    if (Number.isNaN(purchasedAt.getTime())) {
      return credentials.billingPurchasedAt;
    }
    return purchasedAt.toLocaleString('en-US', {
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  })();
  const billingPriceDisplay = `${credentials?.billingPrice || '-'}${
    credentials?.billingIsTest === true
      ? ` ${t('setting.shops:apiSettings.billing.testChargeSuffix')}`
      : ''
  }`;

  const { control, handleSubmit, reset } = useForm<ShopifyV2CredentialsFormType>({
    resolver: yupResolver(
      shopifyV2CredentialsSchema,
    ) as unknown as Resolver<ShopifyV2CredentialsFormType>,
    mode: 'onChange',
    defaultValues: {
      shopDomain: '',
    },
  });

  useEffect(() => {
    if (credentials) {
      reset({
        shopDomain: credentials.shopDomain || '',
      });
    }
  }, [credentials, reset]);

  useEffect(() => {
    if (credentialsQueryStatus === 'pending') {
      return;
    }

    const searchParams = new URLSearchParams(window.location.search);
    const errorMessage = searchParams.get('error_description');
    const hasError = errorMessage != null || searchParams.has('error');
    const isBillingSuccess = searchParams.get('billing_success') === '1';

    if (!hasError && !isBillingSuccess) {
      return;
    }

    if (isBillingSuccess) {
      if (isBillingEnabled) {
        toast.success(t('setting.shops:apiSettings.billing.success'));
      }
      searchParams.delete('billing_success');
    }

    if (hasError) {
      window.sessionStorage.removeItem(authToastStorageKey);
      toast.error(errorMessage || t('setting.shops:apiSettings.authenticate.error'));

      searchParams.delete('error');
      searchParams.delete('error_description');
    }

    const nextSearch = searchParams.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${
      window.location.hash
    }`;
    window.history.replaceState(null, '', nextUrl);
  }, [credentialsQueryStatus, isBillingEnabled]);

  useEffect(() => {
    if (!isOAuthConnected) {
      return;
    }
    if (window.sessionStorage.getItem(authToastStorageKey) !== '1') {
      return;
    }
    window.sessionStorage.removeItem(authToastStorageKey);
    toast.success(t('setting.shops:apiSettings.authenticate.success'));
  }, [isOAuthConnected]);

  const { companyCode } = useAuth();
  if (companyCode == null) {
    throw new Error('Failed to get CompanyCode');
  }

  const onSubmit = (data: ShopifyV2CredentialsFormType) => {
    const params = {
      companyCode: companyCode,
      custShopCode: custShopCode,
      shopDomain: data.shopDomain,
    };

    window.sessionStorage.setItem(authToastStorageKey, '1');
    window.location.assign(
      `${SHOPIFY_V2_REDIRECT_BASE_URL}${ApiDef.internal.settings.shops.apiIntegration.shopifyV2BeginAuth}?${new URLSearchParams(
        params,
      ).toString()}`,
    );
  };

  const handleBeginBilling = () => {
    const params = {
      companyCode,
      custShopCode,
    };

    window.location.assign(
      `${SHOPIFY_V2_REDIRECT_BASE_URL}${ApiDef.internal.settings.shops.apiIntegration.shopifyV2BeginBilling}?${new URLSearchParams(
        params,
      ).toString()}`,
    );
  };

  const handleRefreshBilling = () => {
    refreshBilling(
      { custShopCode },
      {
        onSuccess: (response) => {
          if (response.billingPurchaseStatus === 'ACTIVE') {
            toast.success(t('setting.shops:apiSettings.billing.refreshSuccess'));
            return;
          }
          toast.error(t('setting.shops:apiSettings.billing.notActive'));
        },
        onError: (error) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors
              .map((e: { error: { message: string } }) => e.error.message)
              .join('\n');
            toast.error(errorMessage);
            return;
          }
          toast.error(t('setting.shops:apiSettings.billing.refreshError'));
        },
      },
    );
  };

  const renderBillingStatusBadge = () => {
    if (!isOAuthConnected) {
      return (
        <Badge className="text-gray-500 rounded-md p-2 text-sm border border-gray-200">
          {t('setting.shops:apiSettings.status.notRegistered')}
        </Badge>
      );
    }
    if (isBillingActive) {
      return (
        <Badge className="text-green-500 rounded-md p-2 text-sm border border-green-500">
          {t('setting.shops:apiSettings.billing.status.active')}
        </Badge>
      );
    }
    if (billingStatus === 'PENDING') {
      return (
        <Badge className="text-amber-600 rounded-md p-2 text-sm border border-amber-500">
          {t('setting.shops:apiSettings.billing.status.pending')}
        </Badge>
      );
    }
    if (billingStatus === 'DECLINED' || billingStatus === 'EXPIRED') {
      return (
        <Badge className="text-red-500 rounded-md p-2 text-sm border border-red-500">
          {t('setting.shops:apiSettings.billing.status.inactive')}
        </Badge>
      );
    }
    return (
      <Badge className="text-gray-500 rounded-md p-2 text-sm border border-gray-200">
        {t('setting.shops:apiSettings.billing.status.notStarted')}
      </Badge>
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
        {/* Shop Domain */}
        <Controller
          name="shopDomain"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="shopDomain" className="text-base flex items-center gap-1 mb-1">
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.malls.shopifyV2.fields.adminUrl.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.shopifyV2.fields.adminUrl.label"
                    fallbackHintKey="integrationShopify.shopDomain"
                  />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="shopDomain"
                value={field.value}
                startAdornment="https://"
                startAdornmentVariant="addon"
                onChange={(e) => field.onChange(e.target.value)}
                placeholder={t(
                  'setting.shops:apiSettings.malls.shopifyV2.fields.adminUrl.placeholder',
                )}
                className="bg-white"
                disabled={isOAuthConnected}
              />
              <p className="text-sm text-gray-500 mt-1">
                {t('setting.shops:apiSettings.malls.shopifyV2.fields.adminUrl.hint')}
              </p>
              {fieldState.error?.message && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        {/* Warning message for authenticated state */}
        {!isOAuthConnected && (
          <div className="bg-white border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm">
              {t('setting.shops:apiSettings.malls.shopify.warning.shouldAuthenticate')}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {isOAuthConnected && <ApiDisconnectButton custShopCode={custShopCode} />}
          <Button
            type={isOAuthConnected ? 'button' : 'submit'}
            disabled={isOAuthConnected}
            variant={isOAuthConnected ? 'outline' : undefined}
            className="ml-auto"
          >
            {t('setting.shops:apiSettings.authenticate.button')}
          </Button>
        </div>

        {isBillingEnabled && (
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center gap-2 mb-4">
              {renderBillingStatusBadge()}
              <span className="flex items-center gap-1 font-semibold text-lg">
                {t('setting.shops:apiSettings.billing.title')}
              </span>
            </div>

            {!isOAuthConnected && (
              <p className="text-sm text-gray-500">
                {t('setting.shops:apiSettings.billing.requiresAuth')}
              </p>
            )}

            {isOAuthConnected && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">
                      {t('setting.shops:apiSettings.billing.fields.name')}
                    </p>
                    <p className="font-medium">{billingDisplayName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">
                      {t('setting.shops:apiSettings.billing.fields.purchasedAt')}
                    </p>
                    <p className="font-medium">{billingPurchasedAtDisplay}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">
                      {t('setting.shops:apiSettings.billing.fields.price')}
                    </p>
                    <p className="font-medium">{billingPriceDisplay}</p>
                  </div>
                </div>

                {!isBillingActive && (
                  <div className="bg-white border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                    <CautionCircleFilledIcon className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{t('setting.shops:apiSettings.billing.notActive')}</p>
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2">
                  {!isBillingActive && (
                    <Button type="button" onClick={handleBeginBilling}>
                      {t('setting.shops:apiSettings.billing.begin')}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRefreshBilling}
                    disabled={isRefreshingBilling}
                  >
                    {isRefreshingBilling && (
                      <LoaderCircleIcon className="w-4 h-4 mr-2 animate-spin text-primary" />
                    )}
                    {t('setting.shops:apiSettings.billing.refresh')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </form>
  );
};
