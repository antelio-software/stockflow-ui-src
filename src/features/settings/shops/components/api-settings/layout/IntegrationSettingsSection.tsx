import { Label, Switch, toast } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { HintTooltipAuto } from '../../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../../api-integration-settings';
import type { InternalUpdateApiIntegrationSettingsRequestDto } from '../../../dto';
import { useUpdateIntegrationSettings } from '../../../hooks';
import { supportsApiStockOperation } from './apiSettingsCapability';

interface IntegrationSettingsFormType {
  apiGetOrderFlag: boolean;
  apiUpdateOrderFlag: boolean;
  apiUpdateStockFlag: boolean;
}

interface IntegrationSettingsSectionProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
  ecSiteCode: string;
}

export const IntegrationSettingsSection: React.FC<IntegrationSettingsSectionProps> = ({
  custShopCode,
  integrationSettings,
  ecSiteCode,
}) => {
  const canUseStockOperation = supportsApiStockOperation(ecSiteCode);
  const { mutate: updateSettings, isPending: isUpdatingSettings } = useUpdateIntegrationSettings();
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const { control, reset, watch } = useForm<IntegrationSettingsFormType>({
    mode: 'onChange',
    defaultValues: {
      apiGetOrderFlag: false,
      apiUpdateOrderFlag: false,
      apiUpdateStockFlag: false,
    },
  });

  useEffect(() => {
    if (integrationSettings) {
      reset({
        apiGetOrderFlag: integrationSettings.ecApiGetOrderFlag,
        apiUpdateOrderFlag: integrationSettings.ecApiUpdateOrderFlag,
        apiUpdateStockFlag: integrationSettings.ecApiUpdateStockFlag,
      });
    }
  }, [integrationSettings, reset]);

  const onSettingsChange = useCallback(
    (field: keyof IntegrationSettingsFormType, value: boolean) => {
      const currentValues = watch();
      const params: InternalUpdateApiIntegrationSettingsRequestDto = {
        ...currentValues,
        [field]: value,
      };

      updateSettings(
        { custShopCode, params },
        {
          onSuccess: () => {
            toast.success(t('setting.shops:apiSettings.settings.success'));
          },
          onError: (error: ApiError) => {
            if (error.errors && error.errors.length > 0) {
              const errorMessage = error.errors
                .map((e: { error: { message: string } }) => e.error.message)
                .join('\n');
              toast.error(errorMessage);
            } else {
              toast.error(t('setting.shops:apiSettings.settings.error'));
            }
          },
        },
      );
    },
    [custShopCode, updateSettings, watch],
  );

  return (
    <div className="mt-6">
      <div className="mb-4">
        <span className="flex items-center gap-1 font-semibold text-lg">
          {t('setting.shops:apiSettings.sections.integrationSettings')}
        </span>
        <p className="text-sm text-gray-500 mt-1">
          {t('setting.shops:apiSettings.sections.integrationSettingsHint')}
        </p>
      </div>

      <div className="divide-y divide-gray-200">
        {/* Order Fetch */}
        <Controller
          name="apiGetOrderFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-4 py-3 w-full">
              <Switch
                id="apiGetOrderFlag"
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked);
                  onSettingsChange('apiGetOrderFlag', checked);
                }}
                disabled={!isAuthenticated || isUpdatingSettings}
              />
              <Label
                htmlFor="apiGetOrderFlag"
                className="text-base flex items-center gap-1 font-semibold"
              >
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.fields.apiGetOrderFlag.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.fields.apiGetOrderFlag.label"
                    fallbackHintKey="apiGetOrderFlag"
                  />
                </span>
              </Label>
            </div>
          )}
        />

        {/* Order Update */}
        <Controller
          name="apiUpdateOrderFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-4 py-3 w-full">
              <Switch
                id="apiUpdateOrderFlag"
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked);
                  onSettingsChange('apiUpdateOrderFlag', checked);
                }}
                disabled={!isAuthenticated || isUpdatingSettings}
              />
              <Label
                htmlFor="apiUpdateOrderFlag"
                className="text-base flex items-center gap-1 font-semibold"
              >
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.fields.apiUpdateOrderFlag.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.fields.apiUpdateOrderFlag.label"
                    fallbackHintKey="apiUpdateOrderFlag"
                  />
                </span>
              </Label>
            </div>
          )}
        />

        {/* Stock Update */}
        {canUseStockOperation && (
          <Controller
            name="apiUpdateStockFlag"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-4 py-3 w-full">
                <Switch
                  id="apiUpdateStockFlag"
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked);
                    onSettingsChange('apiUpdateStockFlag', checked);
                  }}
                  disabled={!isAuthenticated || isUpdatingSettings}
                />
                <Label
                  htmlFor="apiUpdateStockFlag"
                  className="text-base flex items-center gap-1 font-semibold"
                >
                  <span className="inline-flex items-center gap-1">
                    {t('setting.shops:apiSettings.fields.apiUpdateStockFlag.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.fields.apiUpdateStockFlag.label"
                      fallbackHintKey="apiUpdateStockFlag"
                    />
                  </span>
                </Label>
              </div>
            )}
          />
        )}
      </div>
    </div>
  );
};
