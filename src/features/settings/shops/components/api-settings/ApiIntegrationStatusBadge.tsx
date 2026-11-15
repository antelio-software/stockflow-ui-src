import { Badge } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import {
  API_INTEGRATION_SETTING_STATUS,
  type ApiIntegrationSettingStatus,
} from '../../../../../shared/constants/const';

type ApiSettingStatusBadgeProps = {
  apiIntegrationSettingStatus: ApiIntegrationSettingStatus;
};

export const ApiIntegrationStatusBadge: React.FC<ApiSettingStatusBadgeProps> = ({
  apiIntegrationSettingStatus,
}) => {
  switch (apiIntegrationSettingStatus) {
    case API_INTEGRATION_SETTING_STATUS.ENABLED: {
      return (
        <Badge className="text-green-500 rounded-md p-2 text-sm border border-green-500">
          {t('setting.shops:apiSettings.status.enabled')}
        </Badge>
      );
    }
    case API_INTEGRATION_SETTING_STATUS.DISABLED: {
      return (
        <Badge className="text-red-500 rounded-md p-2 text-sm border border-red-500">
          {t('setting.shops:apiSettings.status.disabled')}
        </Badge>
      );
    }
    case API_INTEGRATION_SETTING_STATUS.NOT_REGISTERED: {
      return (
        <Badge className="text-gray-500 rounded-md p-2 text-sm border border-gray-200">
          {t('setting.shops:apiSettings.status.notRegistered')}
        </Badge>
      );
    }
    case API_INTEGRATION_SETTING_STATUS.EXPIRED: {
      return (
        <Badge className="text-yellow-500 rounded-md p-2 text-sm border border-yellow-200">
          {t('setting.shops:apiSettings.status.expired')}
        </Badge>
      );
    }
  }
};

export const ApiIntegrationStatusBadgeForTable: React.FC<ApiSettingStatusBadgeProps> = ({
  apiIntegrationSettingStatus,
}) => {
  switch (apiIntegrationSettingStatus) {
    case API_INTEGRATION_SETTING_STATUS.ENABLED: {
      return (
        <Badge className="rounded-full px-2 py-3 text-sm border border-gray-200 bg-white text-gray-700 inline-flex items-center gap-1.5">
          <span className={'w-1.5 h-1.5 rounded-full bg-green-500'} />
          {t('setting.shops:apiSettings.status.enabled')}
        </Badge>
      );
    }
    case API_INTEGRATION_SETTING_STATUS.DISABLED: {
      return (
        <Badge className="rounded-full px-2 py-3 text-sm border border-gray-200 bg-white text-gray-700 inline-flex items-center gap-1.5">
          <span className={'w-1.5 h-1.5 rounded-full bg-red-500'} />
          {t('setting.shops:apiSettings.status.disabled')}
        </Badge>
      );
    }
    case API_INTEGRATION_SETTING_STATUS.NOT_REGISTERED: {
      return (
        <Badge className="rounded-full px-2 py-3 text-sm border border-gray-200 bg-white text-gray-700 inline-flex items-center gap-1.5">
          <span className={'w-1.5 h-1.5 rounded-full bg-gray-400'} />
          {t('setting.shops:apiSettings.status.notRegistered')}
        </Badge>
      );
    }
    case API_INTEGRATION_SETTING_STATUS.EXPIRED: {
      return (
        <Badge className="rounded-full px-2 py-3 text-sm border border-yellow-200 bg-white text-yellow-700 inline-flex items-center gap-1.5">
          <span className={'w-1.5 h-1.5 rounded-full bg-yellow-400'} />
          {t('setting.shops:apiSettings.status.expired')}
        </Badge>
      );
    }
  }
};
