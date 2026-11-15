import { Button, NavigatePreviousIcon } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { PageDef, PageEnum } from '../../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../../shared/layout/components/Loading';
import type { ApiIntegrationSettings } from '../../../api-integration-settings';
import { useShopDetailQuery } from '../../../hooks';
import { IntegrationSettingsSection } from './IntegrationSettingsSection';
import { ManualStockSyncSection } from './ManualStockSyncSection';
import { ShopSelector } from './ShopSelector';
import { supportsApiStockOperation } from './apiSettingsCapability';

interface ApiSettingsLayoutChildrenProps {
  integrationSettings: ApiIntegrationSettings;
}

interface ApiSettingsLayoutProps {
  custShopCode: string;
  ecSiteCode: string;
  children: React.ReactNode | ((props: ApiSettingsLayoutChildrenProps) => React.ReactNode);
}

export const ApiSettingsLayout: React.FC<ApiSettingsLayoutProps> = ({
  custShopCode,
  ecSiteCode,
  children,
}) => {
  const navigate = useNavigate();
  const { data: shopDetail, isLoading: isShopDetailLoading } = useShopDetailQuery(custShopCode);

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
  };

  if (isShopDetailLoading || !shopDetail) {
    return <Loading />;
  }

  const integrationSettings: ApiIntegrationSettings = {
    apiIntegrationSettingStatus: shopDetail.apiIntegrationSettingStatus,
    ecApiGetOrderFlag: shopDetail.ecApiGetOrderFlag,
    ecApiUpdateOrderFlag: shopDetail.ecApiUpdateOrderFlag,
    ecApiUpdateStockFlag: shopDetail.ecApiUpdateStockFlag,
  };

  const childrenProps: ApiSettingsLayoutChildrenProps = {
    integrationSettings,
  };
  const renderedChildren = typeof children === 'function' ? children(childrenProps) : children;
  const canUseStockOperation = supportsApiStockOperation(ecSiteCode);

  return (
    <div className="max-md:mb-24">
      <FeatureCard tone="bordered" className="max-md:mx-0">
        <div className="p-6 max-md:p-4">
          {/* Shop Selector */}
          <ShopSelector
            custShopCode={custShopCode}
            custShopName={shopDetail?.custShopName}
            ecSiteName={shopDetail?.ecSiteName}
            ecSiteCode={ecSiteCode}
          />

          {/* API-specific authentication form */}
          {renderedChildren}

          {/* Integration Settings Section */}
          <IntegrationSettingsSection
            custShopCode={custShopCode}
            integrationSettings={integrationSettings}
            ecSiteCode={ecSiteCode}
          />

          {canUseStockOperation && (
            <ManualStockSyncSection
              custShopCode={custShopCode}
              integrationSettings={integrationSettings}
            />
          )}
        </div>
        <FeatureCardFooter className="mt-0 justify-start border-t border-gray-200 bg-white px-4 py-4 md:px-6 md:py-4">
          <Button
            variant="outline"
            type="button"
            onClick={handleBack}
            className="font-semibold text-gray-600 max-md:w-full"
          >
            <NavigatePreviousIcon className="mr-2 h-4 w-4" />
            {t('common:back')}
          </Button>
        </FeatureCardFooter>
      </FeatureCard>
    </div>
  );
};
