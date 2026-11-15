import { toast } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import colormeIcon from '../../../../../assets/colormeIcon.svg';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface ColorMeCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const ColorMeCredentialsForm: React.FC<ColorMeCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const handleLogin = () => {
    const clientId = import.meta.env.VITE_EC_API_COLOR_ME_CLIENT_ID || '';
    if (!clientId) {
      toast.error(t('setting.shops:apiSettings.malls.colorMe.authenticate.errors.clientIdNotSet'));
      return;
    }

    const redirectPath =
      import.meta.env.VITE_EC_API_COLOR_ME_REDIRECT_PATH || '/ec_api/ColorMe/callback';
    const redirectUri = `${window.location.origin}${redirectPath}`;

    const apiScope = ['read_products', 'write_products', 'read_sales', 'write_sales'].join(' ');

    const state = encodeURIComponent(custShopCode);
    const authUrl = `https://api.shop-pro.jp/oauth/authorize?response_type=code&client_id=${encodeURIComponent(
      clientId,
    )}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(apiScope)}&state=${state}`;

    window.location.href = authUrl;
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
              fallbackHintKey="integrationColorMe.apiCredentialsForm"
            />
          </span>
        </div>
        <div className="space-y-6">
          <div className="flex justify-start">
            <button
              type="button"
              onClick={handleLogin}
              className="flex items-center rounded-4xl border border-[#1A2B57] overflow-hidden hover:opacity-90 transition-opacity"
            >
              <div className="bg-[#1A2B57] flex items-center justify-center p-2 w-1/3">
                <img src={colormeIcon} alt="COLOR ME" className="w-6 h-6" />
              </div>
              <div className="bg-white flex items-center justify-center p-2 w-2/3">
                <span className="text-[#1A2B57] font-medium">
                  {t('setting.shops:apiSettings.authenticate.loginButton')}
                </span>
              </div>
            </button>
          </div>

          <div className="flex justify-start border-t border-gray-200 pt-6">
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
          </div>
        </div>
      </div>
    </>
  );
};
