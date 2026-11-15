import { Button, CautionCircleFilledIcon } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface FutureShopCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const FutureShopCredentialsForm: React.FC<FutureShopCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const handleApply = () => {
    // Open the application URL in a new tab
    window.open('https://fs-form.future-shop.jp/apply/api_application_coop.html', '_blank');
  };

  return (
    <>
      <div className="p-4 border border-gray-200 mt-4 rounded-md">
        <div className="flex items-center gap-2 mb-6">
          <ApiIntegrationStatusBadge
            apiIntegrationSettingStatus={integrationSettings.apiIntegrationSettingStatus}
          />
          <span className="flex items-center gap-1 font-semibold text-lg">
            {t('setting.shops:apiSettings.sections.authentication')}
            <HintTooltipAuto
              i18nKey="setting.shops:apiSettings.sections.authentication"
              fallbackHintKey="integrationFutureShop.apiCredentialsForm"
            />
          </span>
        </div>

        <div className="space-y-6">
          {/* Initial State: Not Registered */}
          {!isAuthenticated && (
            <div className="space-y-4">
              <div className="bg-white border border-red-200 rounded-lg p-3 flex items-start gap-2">
                <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  {t('setting.shops:apiSettings.malls.futureShop.warning.message')}
                </p>
              </div>
              <div className="flex justify-end">
                <Button type="button" onClick={handleApply}>
                  {t('setting.shops:apiSettings.malls.futureShop.apply.button')}
                </Button>
              </div>
            </div>
          )}

          {/* Authenticated State */}
          {isAuthenticated && (
            <div className="flex justify-between">
              <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            </div>
          )}
        </div>
      </div>
    </>
  );
};
