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
import { useEffect, useState } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsShopserveRequestDto } from '../../dto';
import { useRegisterShopserveCredentials, useShopserveCredentialsQuery } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface ShopserveCredentialsFormType {
  shopId: string;
  managerAuthKey: string;
}

const shopserveCredentialsSchema = yup.object().shape({
  shopId: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.shopserve.validation.shopId.required')),
  managerAuthKey: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.shopserve.validation.managerAuthKey.required')),
});

interface ShopserveCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const ShopserveCredentialsForm: React.FC<ShopserveCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const navigate = useNavigate();
  const { data: credentials } = useShopserveCredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegistering } =
    useRegisterShopserveCredentials();

  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);

  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const { control, handleSubmit, reset } = useForm<ShopserveCredentialsFormType>({
    resolver: yupResolver(
      shopserveCredentialsSchema,
    ) as unknown as Resolver<ShopserveCredentialsFormType>,
    mode: 'onChange',
    defaultValues: {
      shopId: '',
      managerAuthKey: '',
    },
  });

  useEffect(() => {
    if (!isAuthenticated && credentials) {
      reset({
        shopId: credentials.shopId || '',
        managerAuthKey: credentials.managerAuthKey || '',
      });
    }
  }, [credentials, isAuthenticated, reset]);

  const onSubmit = (data: ShopserveCredentialsFormType) => {
    const params: InternalRegisterApiCredentialsShopserveRequestDto = {
      shopId: data.shopId,
      managerAuthKey: data.managerAuthKey,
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
              fallbackHintKey="integrationShopserve.apiCredentialsForm"
            />
          </span>
        </div>

        <div className="space-y-6">
          {/* Warning message for unauthenticated state */}
          {!isAuthenticated && (
            <div className="bg-white border border-red-200 rounded-lg p-3 flex items-start gap-2">
              <CautionCircleFilledIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm">
                {t('setting.shops:apiSettings.malls.shopserve.warning.apiRequired')}
              </p>
            </div>
          )}

          {/* Shop ID */}
          <Controller
            name="shopId"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="shopId" className="text-base flex items-center gap-1 mb-1">
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.shopserve.fields.shopId.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.shopserve.fields.shopId.label"
                    fallbackHintKey="integrationShopserve.shopId"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="shopId"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.shopserve.fields.shopId.placeholder',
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

          {/* Manager Authentication Key */}
          <Controller
            name="managerAuthKey"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col">
                <Label htmlFor="managerAuthKey" className="text-base flex items-center gap-1 mb-1">
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.shops:apiSettings.malls.shopserve.fields.managerAuthKey.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:apiSettings.malls.shopserve.fields.managerAuthKey.label"
                    fallbackHintKey="integrationShopserve.managerAuthKey"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="managerAuthKey"
                  type="password"
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  placeholder={t(
                    'setting.shops:apiSettings.malls.shopserve.fields.managerAuthKey.placeholder',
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

          <div className="flex justify-between">
            {/* Disconnect Button */}
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            {/* Authenticate Button */}
            <Button type="submit" size="lg" disabled={isRegistering || isAuthenticated}>
              {isRegistering
                ? t('setting.shops:apiSettings.authenticate.authenticating')
                : t('setting.shops:apiSettings.authenticate.button')}
            </Button>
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
