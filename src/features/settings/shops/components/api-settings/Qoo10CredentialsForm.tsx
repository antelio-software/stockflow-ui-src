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
import { useState } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalQoo10AuthRequestDto } from '../../dto';
import { useQoo10Auth, useQoo10CredentialsQuery } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface Qoo10CredentialsFormType {
  userId: string;
  password: string;
  apiKey: string;
}

const qoo10CredentialsSchema = yup.object().shape({
  userId: yup.string().required(t('setting.shops:apiSettings.malls.qoo10.validation.userId')),
  password: yup.string().required(t('setting.shops:apiSettings.malls.qoo10.validation.password')),
  apiKey: yup.string().required(t('setting.shops:apiSettings.malls.qoo10.validation.apiKey')),
});

interface Qoo10CredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const Qoo10CredentialsForm: React.FC<Qoo10CredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const navigate = useNavigate();
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);
  const { data: credentials } = useQoo10CredentialsQuery(custShopCode, isAuthenticated);
  const { mutate: auth, isPending: isAuthenticating } = useQoo10Auth();
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const { control, handleSubmit } = useForm<Qoo10CredentialsFormType>({
    resolver: yupResolver(qoo10CredentialsSchema) as unknown as Resolver<Qoo10CredentialsFormType>,
    mode: 'onChange',
    defaultValues: {
      userId: '',
      password: '',
      apiKey: '',
    },
  });

  const onSubmit = (data: Qoo10CredentialsFormType) => {
    const params: InternalQoo10AuthRequestDto = {
      userId: data.userId,
      password: data.password,
      apiKey: data.apiKey,
    };

    auth(
      { custShopCode, params },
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
              fallbackHintKey="integrationQoo10.apiCredentialsForm"
            />
          </span>
        </div>

        <div className="space-y-6">
          {!isAuthenticated && (
            <div className="border border-red-200 rounded-lg p-3 flex items-start gap-2">
              <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm">
                {t('setting.shops:apiSettings.malls.qoo10.warning.apiRequired')}
              </p>
            </div>
          )}

          {!isAuthenticated && (
            <>
              <Controller
                name="userId"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label
                      htmlFor="qoo10-userId"
                      className="text-base flex items-center gap-1 mb-1"
                    >
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('setting.shops:apiSettings.malls.qoo10.fields.sellerAccountId')}
                      <HintTooltipAuto
                        i18nKey="setting.shops:apiSettings.malls.qoo10.fields.sellerAccountId"
                        fallbackHintKey="integrationQoo10.userId"
                      />
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="qoo10-userId"
                      type="text"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t('setting.shops:apiSettings.malls.qoo10.fields.placeholder')}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label
                      htmlFor="qoo10-password"
                      className="text-base flex items-center gap-1 mb-1"
                    >
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('setting.shops:apiSettings.malls.qoo10.fields.sellerAccountPassword')}
                      <HintTooltipAuto
                        i18nKey="setting.shops:apiSettings.malls.qoo10.fields.sellerAccountPassword"
                        fallbackHintKey="integrationQoo10.password"
                      />
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="qoo10-password"
                      type="password"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t('setting.shops:apiSettings.malls.qoo10.fields.placeholder')}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="apiKey"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col">
                    <Label
                      htmlFor="qoo10-apiKey"
                      className="text-base flex items-center gap-1 mb-1"
                    >
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('setting.shops:apiSettings.malls.qoo10.fields.apiKey')}
                      <HintTooltipAuto
                        i18nKey="setting.shops:apiSettings.malls.qoo10.fields.apiKey"
                        fallbackHintKey="integrationQoo10.apiKey"
                      />
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="qoo10-apiKey"
                      type="text"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t('setting.shops:apiSettings.malls.qoo10.fields.placeholder')}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </div>
                )}
              />
            </>
          )}

          {isAuthenticated && credentials?.sellerAuthorizationKey && (
            <div className="flex flex-col">
              <Label htmlFor="qoo10-sellerKey" className="text-base flex items-center gap-1 mb-1">
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.malls.qoo10.fields.sellerAuthorizationKey')}
                  <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.qoo10.fields.sellerAuthorizationKey" />
                </span>
              </Label>
              <Input
                id="qoo10-sellerKey"
                type="text"
                value={credentials.sellerAuthorizationKey}
                readOnly
                className="bg-gray-50"
              />
            </div>
          )}

          <div className="flex justify-between flex-wrap gap-2">
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            <Button type="submit" size="lg" disabled={isAuthenticating}>
              {isAuthenticating
                ? t('setting.shops:apiSettings.authenticate.authenticating')
                : t('setting.shops:apiSettings.authenticate.button')}
            </Button>
          </div>
        </div>
      </form>

      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="text-center" showCloseButton={true}>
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
