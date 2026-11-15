import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CautionCircleFilledIcon,
  CheckCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsCrossMallRequestDto } from '../../dto';
import {
  type CrossMallCredentialsFormType,
  crossMallCredentialsSchema,
  defaultCrossMallCredentialsFormValues,
} from '../../form';
import { useCrossMallCredentialsQuery, useRegisterCrossMallCredentials } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface CrossMallCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const CrossMallCredentialsForm: React.FC<CrossMallCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const navigate = useNavigate();
  const { data: credentials } = useCrossMallCredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegistering } =
    useRegisterCrossMallCredentials();

  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const schema = useMemo(() => crossMallCredentialsSchema(t), []);

  const { control, handleSubmit, reset } = useForm<CrossMallCredentialsFormType>({
    resolver: yupResolver(schema) as unknown as Resolver<CrossMallCredentialsFormType>,
    mode: 'onChange',
    defaultValues: defaultCrossMallCredentialsFormValues,
  });

  useEffect(() => {
    if (credentials) {
      reset({
        apiKey: credentials.apiKey || '',
        account: credentials.account || '',
      });
    }
  }, [credentials, reset]);

  const onSubmit = (data: CrossMallCredentialsFormType) => {
    const params: InternalRegisterApiCredentialsCrossMallRequestDto = {
      apiKey: data.apiKey,
      account: data.account,
    };

    registerCredentials(
      { custShopCode, params },
      {
        onSuccess: () => {
          setShowSuccessDialog(true);
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors
              .map((e: { error: { message: string } }) => e.error.message)
              .join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:apiSettings.authenticate.error'));
          }
        },
      },
    );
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
              fallbackHintKey="integrationCrossMall.apiCredentialsForm"
            />
          </span>
        </div>

        {/* Warning message for CROSS MALL */}
        {!isAuthenticated && (
          <div className="bg-white border border-red-200 rounded-lg p-3 flex items-start gap-2 mb-6">
            <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">
              {t('setting.shops:apiSettings.malls.crossMall.warning.apiRequired')}
            </p>
          </div>
        )}

        <div className="space-y-6">
          {/* API Key */}
          <Controller
            name="apiKey"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="apiKey" className="text-base flex items-center gap-1 mb-1">
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.crossMall.fields.apiKey.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.crossMall.fields.apiKey.label"
                    fallbackHintKey="integrationCrossMall.apiKey"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="apiKey"
                  type="text"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.crossMall.fields.apiKey.placeholder',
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

          {/* Company Code */}
          <Controller
            name="account"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="account" className="text-base flex items-center gap-1 mb-1">
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.crossMall.fields.account.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.crossMall.fields.account.label"
                    fallbackHintKey="integrationCrossMall.account"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="account"
                  type="text"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.crossMall.fields.account.placeholder',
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

          {/* Action Buttons */}
          <div className="flex justify-between">
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            {!isAuthenticated && (
              <Button type="submit" size="lg" disabled={isRegistering}>
                {isRegistering
                  ? t('setting.shops:apiSettings.authenticate.authenticating')
                  : t('setting.shops:apiSettings.authenticate.button')}
              </Button>
            )}
            {isAuthenticated && (
              <Button type="button" disabled={true} variant="outline">
                {t('setting.shops:apiSettings.authenticate.button')}
              </Button>
            )}
          </div>
        </div>
      </form>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="text-center" showCloseButton={true}>
          <div className="flex justify-center mb-4">
            <CheckCircleFilledIcon className="w-12 h-12 text-green-500" />
          </div>
          <DialogTitle>
            {t('setting.shops:apiSettings.authenticate.successDialog.title')}
          </DialogTitle>

          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSuccessDialog(false);
                  navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
                }}
              >
                {t('setting.shops:apiSettings.authenticate.successDialog.backToList')}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
