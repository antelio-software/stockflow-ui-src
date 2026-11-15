import { toast } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import baseIcon from '../../../../../assets/BaseIcon.svg';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface BaseCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const BaseCredentialsForm: React.FC<BaseCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const handleLogin = () => {
    const baseClientId = import.meta.env.VITE_EC_API_BASE_CLIENT_ID || '';
    if (!baseClientId) {
      toast.error(t('setting.shops:apiSettings.malls.base.authenticate.errors.clientIdNotSet'));
      return;
    }
    const redirectUri = `${window.location.origin}/ec_api/base/callback`;

    const apiScope =
      import.meta.env.VITE_BASE_API_SCOPE ||
      ['read_users', 'read_orders', 'read_items', 'write_items', 'write_orders'].join(' ');

    const baseAuthUrl = `https://api.thebase.in/1/oauth/authorize?response_type=code&client_id=${baseClientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&scope=${encodeURIComponent(apiScope)}&state=${custShopCode}`;
    window.location.href = baseAuthUrl;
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
              fallbackHintKey="integrationBase.apiCredentialsForm"
            />
          </span>
        </div>

        <div className="space-y-6">
          {}
          <div className="flex justify-start">
            <button
              type="button"
              onClick={handleLogin}
              className="flex items-center rounded-4xl border border-teal-400 overflow-hidden hover:opacity-90 transition-opacity"
            >
              <div className="bg-[#0FAFAA] flex items-center justify-center p-2 w-1/3">
                <img src={baseIcon} alt="BASE" className="w-6 h-6" />
              </div>
              <div className="bg-white flex items-center justify-center p-2 w-2/3">
                <span className="text-[#0FAFAA] font-medium">
                  {t('setting.shops:apiSettings.authenticate.loginButton')}
                </span>
              </div>
            </button>
          </div>

          {/* Disconnect Button */}
          {isAuthenticated && (
            <div className="flex justify-start border-t border-gray-200 pt-6">
              <ApiDisconnectButton custShopCode={custShopCode} />
            </div>
          )}
        </div>
      </div>
    </>
  );
};
