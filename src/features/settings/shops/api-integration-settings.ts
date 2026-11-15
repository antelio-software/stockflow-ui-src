import {
  API_INTEGRATION_SETTING_STATUS,
  type ApiIntegrationSettingStatus,
} from '../../../shared/constants/const';

export interface ApiIntegrationSettings {
  apiIntegrationSettingStatus: ApiIntegrationSettingStatus;
  ecApiGetOrderFlag: boolean;
  ecApiUpdateOrderFlag: boolean;
  ecApiUpdateStockFlag: boolean;
}

export const isApiAuthenticated = (
  apiIntegrationSettingStatus: ApiIntegrationSettingStatus,
): boolean => {
  if (
    apiIntegrationSettingStatus === API_INTEGRATION_SETTING_STATUS.DISABLED ||
    apiIntegrationSettingStatus === API_INTEGRATION_SETTING_STATUS.ENABLED ||
    apiIntegrationSettingStatus === API_INTEGRATION_SETTING_STATUS.EXPIRED
  ) {
    return true;
  }
  return false;
};

export const isApiAvailable = (
  apiIntegrationSettingStatus: ApiIntegrationSettingStatus,
): boolean => {
  if (
    apiIntegrationSettingStatus === API_INTEGRATION_SETTING_STATUS.DISABLED ||
    apiIntegrationSettingStatus === API_INTEGRATION_SETTING_STATUS.ENABLED
  ) {
    return true;
  }
  return false;
};
