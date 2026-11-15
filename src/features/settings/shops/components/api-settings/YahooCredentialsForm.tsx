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
  Textarea,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import yahooIcon from '../../../../../assets/YahooIcon.svg';
import { API_INTEGRATION_SETTING_STATUS } from '../../../../../shared/constants/const';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsYahooRequestDto } from '../../dto';
import { useRegisterYahooCredentials, useYahooCredentialsQuery } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface YahooCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

const credentialsSchema = yup.object({
  sellerId: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.yahoo.validation.sellerId.required')),
  publicKey: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.yahoo.validation.publicKey.required')),
  publicKeyVersion: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.yahoo.validation.publicKeyVersion.required')),
});

type CredentialsFormType = yup.InferType<typeof credentialsSchema>;

export const YahooCredentialsForm: React.FC<YahooCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const { data: credentials } = useYahooCredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegisteringCredentials } =
    useRegisterYahooCredentials();

  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);
  const hasCredentials = !!credentials;

  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CredentialsFormType>({
    resolver: yupResolver(credentialsSchema),
    defaultValues: {
      sellerId: '',
      publicKey: '',
      publicKeyVersion: '',
    },
  });

  useEffect(() => {
    if (credentials) {
      reset({
        sellerId: credentials.sellerId,
        publicKey: credentials.publicKey,
        publicKeyVersion: credentials.publicKeyVersion,
      });
    }
  }, [credentials, reset]);

  const handleLogin = () => {
    const yahooClientId = import.meta.env.VITE_EC_API_YAHOO_CLIENT_ID || '';
    if (!yahooClientId) {
      toast.error(t('setting.shops:apiSettings.malls.yahoo.authenticate.errors.clientIdNotSet'));
      return;
    }
    const redirectUri = `${window.location.origin}/ec-api/yahoo/callback`;

    const scope = 'openid profile';
    const yahooAuthUrl = `https://auth.login.yahoo.co.jp/yconnect/v2/authorization?response_type=code&client_id=${yahooClientId}&redirect_uri=${encodeURIComponent(
      redirectUri,
    )}&scope=${encodeURIComponent(scope)}&state=${custShopCode}`;
    window.location.href = yahooAuthUrl;
  };

  const onSubmit = (data: CredentialsFormType) => {
    const params: InternalRegisterApiCredentialsYahooRequestDto = {
      sellerId: data.sellerId,
      publicKey: data.publicKey,
      publicKeyVersion: data.publicKeyVersion,
    };

    registerCredentials(
      {
        custShopCode,
        params,
      },
      {
        onSuccess: () => {
          setSuccessDialogOpen(true);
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

  const isExpired =
    integrationSettings.apiIntegrationSettingStatus === API_INTEGRATION_SETTING_STATUS.EXPIRED;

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
              fallbackHintKey="integrationYahoo.apiCredentialsForm"
            />
          </span>
        </div>

        <div className="space-y-6">
          {}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex justify-start">
              <button
                type="button"
                onClick={handleLogin}
                disabled={isAuthenticated && hasCredentials}
                className={`flex items-center rounded-4xl border border-[#FF0033] overflow-hidden transition-opacity ${isAuthenticated && hasCredentials ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
              >
                <div className="bg-[#FF0033] flex items-center justify-center p-2 w-1/3">
                  <img src={yahooIcon} alt="Yahoo!" className="w-6 h-6" />
                </div>
                <div className="bg-white flex items-center justify-center p-2 w-2/3">
                  <span className="text-[#FF0033] font-medium">
                    {t('setting.shops:apiSettings.authenticate.loginButton')}
                  </span>
                </div>
              </button>
            </div>
            {isAuthenticated && (
              <div className="text-sm text-[#FF0033]">
                {t('setting.shops:apiSettings.fields.refreshTokenEndDate.label')}:
                {credentials?.refreshTokenEndDate
                  ? ` ${new Date(credentials.refreshTokenEndDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}`
                  : ''}
              </div>
            )}
          </div>

          {}
          {hasCredentials && (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {isExpired && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 flex items-start gap-2">
                  <CautionCircleFilledIcon className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-yellow-800">
                    {t('setting.shops:apiSettings.malls.yahoo.warning.reauthRequired')}
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="sellerId" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('setting.shops:apiSettings.malls.yahoo.fields.sellerId.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.malls.yahoo.fields.sellerId.label"
                      fallbackHintKey="integrationYahoo.sellerId"
                    />
                  </span>
                </Label>
                <Input
                  id="sellerId"
                  {...register('sellerId')}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.yahoo.fields.sellerId.placeholder',
                  )}
                  className="bg-white"
                />
                {errors.sellerId && (
                  <p className="text-red-500 text-sm mt-1">{errors.sellerId.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="publicKey" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('setting.shops:apiSettings.malls.yahoo.fields.publicKey.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.malls.yahoo.fields.publicKey.label"
                      fallbackHintKey="integrationYahoo.publicKey"
                    />
                  </span>
                </Label>
                <Textarea
                  id="publicKey"
                  {...register('publicKey')}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.yahoo.fields.publicKey.placeholder',
                  )}
                  className="bg-white min-h-[120px]"
                  rows={6}
                />
                {errors.publicKey && (
                  <p className="text-red-500 text-sm mt-1">{errors.publicKey.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="publicKeyVersion" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('setting.shops:apiSettings.malls.yahoo.fields.publicKeyVersion.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.malls.yahoo.fields.publicKeyVersion.label"
                      fallbackHintKey="integrationYahoo.publicKeyVersion"
                    />
                  </span>
                </Label>
                <Input
                  id="publicKeyVersion"
                  {...register('publicKeyVersion')}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.yahoo.fields.publicKeyVersion.placeholder',
                  )}
                  className="bg-white"
                />
                {errors.publicKeyVersion && (
                  <p className="text-red-500 text-sm mt-1">{errors.publicKeyVersion.message}</p>
                )}
              </div>

              <div className="flex justify-between">
                <ApiDisconnectButton
                  custShopCode={custShopCode}
                  disabled={!isAuthenticated || !hasCredentials}
                />
                <Button type="submit" size="lg" disabled={isRegisteringCredentials}>
                  {t('setting.shops:apiSettings.authenticate.button')}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="text-center" showCloseButton={false}>
          <div className="flex justify-center mb-4">
            <CheckCircleFilledIcon className="w-16 h-16 text-green-500" />
          </div>
          <DialogTitle>
            {t('setting.shops:apiSettings.authenticate.successDialog.title')}
          </DialogTitle>
          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full">
              <Button
                variant="outline"
                onClick={() => {
                  setSuccessDialogOpen(false);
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
