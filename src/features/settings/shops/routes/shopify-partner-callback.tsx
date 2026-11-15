import { Button, LoaderCircleIcon } from '@acme/design-system';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { t } from 'i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiDef } from '../../../../shared/constants/apiDef';
import { CACHE_TIMES } from '../../../../shared/constants/cache';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import type { ApiError } from '../../../../utils/axiosUtil';
import { SHOPIFY_V2_REDIRECT_BASE_URL } from '../../../../utils/axiosUtil';
import { authApi } from '../../../auth/api';
import { useAuthStore } from '../../../auth/store';
import { shopApi } from '../api';
import { useAllShops, useShopifyV2LaunchContextQuery } from '../hooks';

interface ShopifyPartnerCallbackSearch {
  shop?: string;
}

const SHOPIFY_V2_CREDENTIAL_QUERY_BATCH_SIZE = 50;

const readPersistedAuthCompany = (): {
  companyCode: string | null;
  companyName: string | null;
  allianceNo: string | null;
} => {
  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage == null) {
      return { companyCode: null, companyName: null, allianceNo: null };
    }

    const parsed = JSON.parse(authStorage) as {
      state?: {
        companyCode?: string | null;
        companyName?: string | null;
        allianceNo?: string | null;
      };
    };

    return {
      companyCode: parsed.state?.companyCode ?? null,
      companyName: parsed.state?.companyName ?? null,
      allianceNo: parsed.state?.allianceNo ?? null,
    };
  } catch {
    return { companyCode: null, companyName: null, allianceNo: null };
  }
};

function ShopifyPartnerCallbackPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as ShopifyPartnerCallbackSearch;
  const shopDomain = search.shop ?? '';
  const shopLabel = shopDomain.replace('.myshopify.com', '');
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const companyCode = useAuthStore((state) => state.companyCode);
  const companyName = useAuthStore((state) => state.companyName);
  const allianceNo = useAuthStore((state) => state.allianceNo);
  const checkSession = useAuthStore((state) => state.checkSession);
  const switchCompany = useAuthStore((state) => state.switchCompany);
  const authToastStorageKey = 'shopifyV2AuthToastPending';
  const [redirectTarget, setRedirectTarget] = useState<'auth' | 'billing' | 'settings' | null>(
    null,
  );
  const [selectedCustShopCode, setSelectedCustShopCode] = useState('');
  const [visibleShopCount, setVisibleShopCount] = useState(0);
  const persistedAuthCompany = readPersistedAuthCompany();
  const currentCompanyCode = persistedAuthCompany.companyCode ?? companyCode;

  const { isLoading: isCheckingSession } = useQuery({
    queryKey: queryKeys.auth.session,
    queryFn: async () => {
      if (!useAuthStore.getState().isAuthenticated) {
        await checkSession();
      }
      return { validated: true };
    },
    staleTime: CACHE_TIMES.LONG,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const {
    data: companies = [],
    isLoading: isLoadingCompanies,
    isError: isCompaniesError,
    refetch: refetchCompanies,
  } = useQuery({
    queryKey: queryKeys.auth.companies(),
    queryFn: () => authApi.getCompanies(),
    enabled: isAuthenticated,
    staleTime: CACHE_TIMES.LONG,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const launchContextQuery = useShopifyV2LaunchContextQuery(
    shopDomain,
    !isCheckingSession && isAuthenticated,
  );
  const launchContext = launchContextQuery.data;
  const shouldLoadSelectableShops =
    !isCheckingSession &&
    isAuthenticated &&
    redirectTarget == null &&
    launchContext?.status === 'unmapped';
  const {
    shops,
    isLoading: isLoadingShops,
    isError: isShopListError,
    isFetching: isFetchingShops,
    refetch: refetchShops,
  } = useAllShops(shouldLoadSelectableShops, currentCompanyCode);

  const targetMappedCompany = useMemo(() => {
    if (launchContext?.companyCode == null) {
      return null;
    }

    return companies.find((company) => company.companyCode === launchContext.companyCode) ?? null;
  }, [companies, launchContext?.companyCode]);

  const shopifyV2CandidateShops = useMemo(() => {
    return [...shops]
      .filter((shop) => shop.ecSiteCode === EC_SITE_CODE.SHOPIFY_V2)
      .sort((left, right) => left.custShopCode.localeCompare(right.custShopCode));
  }, [shops]);

  useEffect(() => {
    if (!shouldLoadSelectableShops) {
      setVisibleShopCount(0);
      return;
    }

    setVisibleShopCount(
      Math.min(SHOPIFY_V2_CREDENTIAL_QUERY_BATCH_SIZE, shopifyV2CandidateShops.length),
    );
  }, [shouldLoadSelectableShops, shopifyV2CandidateShops]);

  const visibleShopifyV2CandidateShops = useMemo(() => {
    return shopifyV2CandidateShops.slice(0, visibleShopCount);
  }, [shopifyV2CandidateShops, visibleShopCount]);

  const shopifyV2CredentialQueries = useQueries({
    queries: visibleShopifyV2CandidateShops.map((shop) => ({
      queryKey: [
        'settings',
        'shops',
        'apiIntegration',
        'shopifyV2SelectableCredentials',
        currentCompanyCode ?? '',
        shop.custShopCode,
      ] as const,
      queryFn: async () => {
        try {
          return await shopApi.getShopifyV2Credentials(shop.custShopCode);
        } catch (error) {
          if ((error as ApiError)?.status === 404) {
            return null;
          }
          throw error;
        }
      },
      enabled: shouldLoadSelectableShops,
      retry: false,
      refetchOnWindowFocus: false,
    })),
  });

  const isSelectableShopError = shopifyV2CredentialQueries.some((query) => query.isError);
  const areVisibleCredentialQueriesSettled =
    visibleShopifyV2CandidateShops.length > 0 &&
    shopifyV2CredentialQueries.length === visibleShopifyV2CandidateShops.length &&
    shopifyV2CredentialQueries.every((query) => !query.isPending && !query.isFetching);

  useEffect(() => {
    if (!shouldLoadSelectableShops || isSelectableShopError) {
      return;
    }

    if (visibleShopCount >= shopifyV2CandidateShops.length) {
      return;
    }

    if (!areVisibleCredentialQueriesSettled) {
      return;
    }

    setVisibleShopCount((prev) =>
      Math.min(prev + SHOPIFY_V2_CREDENTIAL_QUERY_BATCH_SIZE, shopifyV2CandidateShops.length),
    );
  }, [
    shouldLoadSelectableShops,
    isSelectableShopError,
    visibleShopCount,
    shopifyV2CandidateShops.length,
    areVisibleCredentialQueriesSettled,
  ]);

  const isLoadingSelectableShops =
    shouldLoadSelectableShops &&
    !isSelectableShopError &&
    (visibleShopCount < shopifyV2CandidateShops.length ||
      shopifyV2CredentialQueries.some((query) => query.isPending || query.isFetching));
  const selectableShops = useMemo(() => {
    return visibleShopifyV2CandidateShops.filter((_, index) => {
      const credentials = shopifyV2CredentialQueries[index]?.data as
        | { shopDomain?: string | null }
        | null
        | undefined;
      return credentials == null || credentials.shopDomain === '';
    });
  }, [visibleShopifyV2CandidateShops, shopifyV2CredentialQueries]);

  const returnTo = useMemo(() => {
    return `${window.location.pathname}${window.location.search}${window.location.hash}`;
  }, []);

  const syncCompanyContextFromStorage = useCallback(() => {
    const persistedCompany = readPersistedAuthCompany();
    if (persistedCompany.companyCode == null || persistedCompany.companyName == null) {
      return;
    }

    if (
      persistedCompany.companyCode === companyCode &&
      persistedCompany.companyName === companyName &&
      persistedCompany.allianceNo === allianceNo
    ) {
      return;
    }

    switchCompany(
      persistedCompany.companyCode,
      persistedCompany.companyName,
      persistedCompany.allianceNo,
    );
  }, [allianceNo, companyCode, companyName, switchCompany]);

  const startShopifyV2Auth = useCallback(
    (targetCompanyCode: string, custShopCode: string, targetShopDomain: string) => {
      const params = new URLSearchParams({
        companyCode: targetCompanyCode,
        custShopCode,
        shopDomain: targetShopDomain,
      });
      window.sessionStorage.setItem(authToastStorageKey, '1');
      setRedirectTarget('auth');
      window.location.assign(
        `${SHOPIFY_V2_REDIRECT_BASE_URL}${ApiDef.internal.settings.shops.apiIntegration.shopifyV2BeginAuth}?${params.toString()}`,
      );
    },
    [],
  );

  const startShopifyV2Billing = useCallback((targetCompanyCode: string, custShopCode: string) => {
    const params = new URLSearchParams({
      companyCode: targetCompanyCode,
      custShopCode,
    });
    setRedirectTarget('billing');
    window.location.assign(
      `${SHOPIFY_V2_REDIRECT_BASE_URL}${ApiDef.internal.settings.shops.apiIntegration.shopifyV2BeginBilling}?${params.toString()}`,
    );
  }, []);

  useEffect(() => {
    syncCompanyContextFromStorage();

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== 'auth-storage') {
        return;
      }

      syncCompanyContextFromStorage();
    };

    const handleFocus = () => {
      syncCompanyContextFromStorage();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
    };
  }, [syncCompanyContextFromStorage]);

  useEffect(() => {
    if (!isAuthenticated || shopDomain === '' || launchContext == null || redirectTarget != null) {
      return;
    }

    if (launchContext.status !== 'mapped') {
      return;
    }

    if (launchContext.companyCode == null || launchContext.custShopCode == null) {
      return;
    }

    if (currentCompanyCode !== launchContext.companyCode) {
      if (targetMappedCompany == null) {
        return;
      }

      switchCompany(
        targetMappedCompany.companyCode,
        targetMappedCompany.companyName,
        targetMappedCompany.allianceNo,
      );
      return;
    }

    if (!launchContext.oauthConnected) {
      startShopifyV2Auth(
        launchContext.companyCode,
        launchContext.custShopCode,
        launchContext.shopDomain,
      );
      return;
    }

    if (launchContext.billingEnabled && launchContext.billingPurchaseStatus !== 'ACTIVE') {
      startShopifyV2Billing(launchContext.companyCode, launchContext.custShopCode);
      return;
    }

    setRedirectTarget('settings');
    navigate({
      to: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2].path,
      params: { custShopCode: launchContext.custShopCode },
      replace: true,
    });
  }, [
    isAuthenticated,
    launchContext,
    navigate,
    currentCompanyCode,
    redirectTarget,
    shopDomain,
    startShopifyV2Auth,
    startShopifyV2Billing,
    switchCompany,
    targetMappedCompany,
  ]);

  useEffect(() => {
    if (launchContext?.status !== 'unmapped') {
      setSelectedCustShopCode('');
      return;
    }

    if (
      selectedCustShopCode !== '' &&
      selectableShops.some((shop) => shop.custShopCode === selectedCustShopCode)
    ) {
      return;
    }

    if (selectableShops.length === 1) {
      setSelectedCustShopCode(selectableShops[0].custShopCode);
      return;
    }

    if (selectedCustShopCode !== '') {
      setSelectedCustShopCode('');
    }
  }, [launchContext?.status, selectableShops, selectedCustShopCode]);

  const handleStartSelectedShopAuth = () => {
    if (currentCompanyCode == null || selectedCustShopCode === '' || shopDomain === '') {
      return;
    }

    startShopifyV2Auth(currentCompanyCode, selectedCustShopCode, shopDomain);
  };

  const renderBody = () => {
    if (shopDomain === '') {
      return (
        <>
          <p className="text-sm leading-6 text-gray-600">
            {t('setting.shops:apiSettings.partnerCallback.description')}
          </p>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {t('setting.shops:apiSettings.partnerCallback.note')}
          </div>
        </>
      );
    }

    if (isCheckingSession) {
      return (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <LoaderCircleIcon className="animate-spin" size={18} />
          <span>{t('setting.shops:apiSettings.partnerCallback.checkingSession')}</span>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-gray-600">
            {t('setting.shops:apiSettings.partnerCallback.loginRequired')}
          </p>
          <Button
            type="button"
            onClick={() =>
              navigate({
                to: PageDef[PageEnum.LOGIN].path,
                search: { returnTo },
              })
            }
          >
            {t('setting.shops:apiSettings.partnerCallback.toLogin')}
          </Button>
        </div>
      );
    }

    if (redirectTarget != null) {
      const loadingKey =
        redirectTarget === 'auth'
          ? 'redirectingAuth'
          : redirectTarget === 'billing'
            ? 'redirectingBilling'
            : 'redirectingSettings';

      return (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <LoaderCircleIcon className="animate-spin" size={18} />
          <span>{t(`setting.shops:apiSettings.partnerCallback.${loadingKey}`)}</span>
        </div>
      );
    }

    if (launchContextQuery.isLoading) {
      return (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <LoaderCircleIcon className="animate-spin" size={18} />
          <span>{t('setting.shops:apiSettings.partnerCallback.checkingShop')}</span>
        </div>
      );
    }

    if (launchContextQuery.isError) {
      return (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-red-600">
            {t('setting.shops:apiSettings.partnerCallback.resolveError')}
          </p>
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>
            {t('setting.shops:apiSettings.partnerCallback.retry')}
          </Button>
        </div>
      );
    }

    if (
      launchContext?.status === 'mapped' &&
      launchContext.companyCode != null &&
      currentCompanyCode !== launchContext.companyCode
    ) {
      if (isLoadingCompanies) {
        return (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <LoaderCircleIcon className="animate-spin" size={18} />
            <span>{t('setting.shops:apiSettings.partnerCallback.checkingShop')}</span>
          </div>
        );
      }

      if (isCompaniesError || targetMappedCompany == null) {
        return (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-red-600">
              {t('setting.shops:apiSettings.partnerCallback.resolveError')}
            </p>
            <Button type="button" variant="outline" onClick={() => void refetchCompanies()}>
              {t('setting.shops:apiSettings.partnerCallback.retry')}
            </Button>
          </div>
        );
      }
    }

    switch (launchContext?.status) {
      case 'unmapped':
        if (currentCompanyCode == null) {
          return (
            <p className="text-sm leading-6 text-red-600">
              {t('setting.shops:apiSettings.partnerCallback.companyContextMissing')}
            </p>
          );
        }

        if (isLoadingShops || isFetchingShops || isLoadingSelectableShops) {
          return (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <LoaderCircleIcon className="animate-spin" size={18} />
              <span>{t('setting.shops:apiSettings.partnerCallback.loadingShopList')}</span>
            </div>
          );
        }

        if (isShopListError || isSelectableShopError) {
          return (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-red-600">
                {t('setting.shops:apiSettings.partnerCallback.shopListError')}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void refetchShops();
                  for (const query of shopifyV2CredentialQueries) {
                    void query.refetch();
                  }
                }}
              >
                {t('setting.shops:apiSettings.partnerCallback.retry')}
              </Button>
            </div>
          );
        }

        if (selectableShops.length === 0) {
          const emptyStateMessage =
            shopifyV2CandidateShops.length === 0
              ? t('setting.shops:apiSettings.partnerCallback.noShopifyV2Shops')
              : t('setting.shops:apiSettings.partnerCallback.noAvailableShopifyV2Shops');

          return (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-gray-600">{emptyStateMessage}</p>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                {t('setting.shops:apiSettings.partnerCallback.note')}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={() => navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS_CREATE].path })}
                >
                  {t('setting.shops:apiSettings.partnerCallback.toCreateShop')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path })}
                >
                  {t('setting.shops:apiSettings.partnerCallback.toSettings')}
                </Button>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-gray-600">
              {t('setting.shops:apiSettings.partnerCallback.unmapped')}
            </p>
            <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
              {t('setting.shops:apiSettings.partnerCallback.selectShop')}
            </div>
            <div className="space-y-3">
              {selectableShops.map((shop) => {
                const selected = selectedCustShopCode === shop.custShopCode;
                const primaryLabel =
                  shop.custShopName?.trim() || shop.custShopStoreName?.trim() || shop.custShopCode;

                return (
                  <label
                    key={shop.custShopCode}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                      selected
                        ? 'border-sky-500 bg-sky-50'
                        : 'border-gray-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shopify-v2-launch-shop"
                      className="mt-1 h-4 w-4"
                      checked={selected}
                      onChange={() => setSelectedCustShopCode(shop.custShopCode)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900">{primaryLabel}</p>
                      <div className="mt-1 space-y-1 text-sm text-gray-500">
                        <p>
                          {t('setting.shops:apiSettings.partnerCallback.shopCode', {
                            custShopCode: shop.custShopCode,
                          })}
                        </p>
                        {shop.custShopStoreName?.trim() &&
                          shop.custShopStoreName !== shop.custShopName && (
                            <p>
                              {t('setting.shops:apiSettings.partnerCallback.storeName', {
                                shop: shop.custShopStoreName,
                              })}
                            </p>
                          )}
                      </div>
                    </div>
                    {selected && (
                      <span className="text-sm font-medium text-sky-700">
                        {t('setting.shops:apiSettings.partnerCallback.selected')}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {t('setting.shops:apiSettings.partnerCallback.note')}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled={selectedCustShopCode === ''}
                onClick={handleStartSelectedShopAuth}
              >
                {t('setting.shops:apiSettings.partnerCallback.beginSelectedShopAuth')}
              </Button>
            </div>
          </div>
        );
      case 'duplicate':
        return (
          <p className="text-sm leading-6 text-red-600">
            {t('setting.shops:apiSettings.partnerCallback.duplicate')}
          </p>
        );
      case 'forbidden':
        return (
          <p className="text-sm leading-6 text-red-600">
            {t('setting.shops:apiSettings.partnerCallback.forbidden')}
          </p>
        );
      default:
        return (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <LoaderCircleIcon className="animate-spin" size={18} />
            <span>{t('setting.shops:apiSettings.partnerCallback.checkingShop')}</span>
          </div>
        );
    }
  };

  return (
    <BasePageDiv>
      <div className="mx-auto max-w-3xl py-10">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">
              {t('setting.shops:apiSettings.partnerCallback.title')}
            </h2>
            {shopLabel !== '' && (
              <p className="text-sm text-gray-500">
                {t('setting.shops:apiSettings.partnerCallback.shop', {
                  shop: shopLabel,
                })}
              </p>
            )}
            {renderBody()}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {isAuthenticated && (
              <Button
                type="button"
                onClick={() => navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path })}
              >
                {t('setting.shops:apiSettings.partnerCallback.toSettings')}
              </Button>
            )}
            {isAuthenticated && (
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: PageDef[PageEnum.DASHBOARD].path })}
              >
                {t('setting.shops:apiSettings.partnerCallback.toDashboard')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </BasePageDiv>
  );
}

export default withErrorBoundary(ShopifyPartnerCallbackPage);
