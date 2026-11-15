import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  CautionCircleFilledIcon,
  CheckCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
  Switch,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useState } from 'react';
import type { Resolver } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { type ApiIntegrationSettings, isApiAuthenticated } from '../../api-integration-settings';
import type { InternalRegisterApiCredentialsRakutenRequestDto } from '../../dto';
import { useRakutenCredentialsQuery, useRegisterRakutenCredentials } from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface RakutenCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

const credentialsSchema = yup.object({
  serviceSecret: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.rakuten.validation.serviceSecret.required')),
  licenseKey: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.rakuten.validation.licenseKey.required')),
  shopUrl: yup
    .string()
    .required(t('setting.shops:apiSettings.malls.rakuten.validation.shopUrl.required')),
  isSkuProjectApplied: yup.boolean().required(),
});

type CredentialsFormType = yup.InferType<typeof credentialsSchema>;

export const RakutenCredentialsForm: React.FC<RakutenCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const navigate = useNavigate();
  const { data: credentials } = useRakutenCredentialsQuery(custShopCode);
  const { mutate: registerCredentials, isPending: isRegisteringCredentials } =
    useRegisterRakutenCredentials();
  const isAuthenticated = isApiAuthenticated(integrationSettings.apiIntegrationSettingStatus);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CredentialsFormType>({
    resolver: yupResolver(credentialsSchema) as unknown as Resolver<CredentialsFormType>,
    defaultValues: {
      serviceSecret: '',
      licenseKey: '',
      shopUrl: '',
      isSkuProjectApplied: false,
    },
  });

  const isSkuProjectApplied = watch('isSkuProjectApplied');

  useEffect(() => {
    if (credentials) {
      // Extract the shop URL suffix (remove the prefix)
      const shopUrlSuffix = credentials.shopUrl.replace('https://www.rakuten.co.jp/', '');
      reset({
        serviceSecret: credentials.serviceSecret,
        licenseKey: credentials.licenseKey,
        shopUrl: shopUrlSuffix,
        isSkuProjectApplied: false, // This should come from shop detail, but for now default to false
      });
    } else {
      reset({
        serviceSecret: '',
        licenseKey: '',
        shopUrl: '',
        isSkuProjectApplied: false,
      });
    }
  }, [credentials, reset]);

  const onSubmit = (data: CredentialsFormType) => {
    const params: InternalRegisterApiCredentialsRakutenRequestDto = {
      serviceSecret: data.serviceSecret,
      licenseKey: data.licenseKey,
      shopUrl: `https://www.rakuten.co.jp/${data.shopUrl}`,
      isSkuProjectApplied: data.isSkuProjectApplied ?? false,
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

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false);
    // Navigate back to shops list
    navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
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
              fallbackHintKey="integrationRakuten.apiCredentialsForm"
            />
          </span>
        </div>

        {/* Warning Message */}
        {!isAuthenticated && (
          <div className="bg-white border border-red-300 rounded-md p-4 flex items-start gap-2 mb-6">
            <CautionCircleFilledIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">
              {t('setting.shops:apiSettings.malls.rakuten.warning.apiRequired')}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Rakuten SKU Project */}
          <div>
            <Label htmlFor="isSkuProjectApplied" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.malls.rakuten.fields.skuProject.label')}
                <HintTooltipAuto
                  i18nKey="setting.shops:apiSettings.malls.rakuten.fields.skuProject.label"
                  fallbackHintKey="integrationRakuten.isSkuProjectApplied"
                />
              </span>
            </Label>
            <div className="flex items-center gap-2 mt-2">
              <Switch
                id="isSkuProjectApplied"
                checked={isSkuProjectApplied}
                onCheckedChange={(checked) => {
                  reset({ ...watch(), isSkuProjectApplied: checked });
                }}
                disabled={isAuthenticated}
              />
              <Label htmlFor="isSkuProjectApplied" className="text-base">
                <span className="inline-flex items-center gap-1">
                  {t('setting.shops:apiSettings.malls.rakuten.fields.skuProject.toggleLabel')}
                  <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.rakuten.fields.skuProject.toggleLabel" />
                </span>
              </Label>
            </div>
          </div>

          {/* serviceSecret */}
          <div>
            <Label htmlFor="serviceSecret" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.malls.rakuten.fields.serviceSecret.label')}
                <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.rakuten.fields.serviceSecret.label" />
              </span>
            </Label>
            <Input
              id="serviceSecret"
              {...register('serviceSecret')}
              placeholder={t(
                'setting.shops:apiSettings.malls.rakuten.fields.serviceSecret.placeholder',
              )}
              className="bg-white"
              disabled={isAuthenticated}
            />
            {errors.serviceSecret && (
              <p className="text-red-500 text-sm mt-1">{errors.serviceSecret.message}</p>
            )}
          </div>

          {/* licenseKey */}
          <div>
            <Label htmlFor="licenseKey" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.malls.rakuten.fields.licenseKey.label')}
                <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.rakuten.fields.licenseKey.label" />
              </span>
            </Label>
            <Input
              id="licenseKey"
              {...register('licenseKey')}
              placeholder={t(
                'setting.shops:apiSettings.malls.rakuten.fields.licenseKey.placeholder',
              )}
              className="bg-white"
              disabled={isAuthenticated}
            />
            {errors.licenseKey && (
              <p className="text-red-500 text-sm mt-1">{errors.licenseKey.message}</p>
            )}
          </div>

          {/* shopUrl */}
          <div>
            <Label htmlFor="shopUrl" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('setting.shops:apiSettings.malls.rakuten.fields.shopUrl.label')}
                <HintTooltipAuto i18nKey="setting.shops:apiSettings.malls.rakuten.fields.shopUrl.label" />
              </span>
            </Label>
            <div className="flex items-center gap-0">
              <div className="bg-gray-50 border border-r-0 border-gray-300 rounded-l-md px-3 py-2 text-sm text-gray-700">
                https://www.rakuten.co.jp/
              </div>
              <Input
                id="shopUrl"
                {...register('shopUrl')}
                placeholder={t(
                  'setting.shops:apiSettings.malls.rakuten.fields.shopUrl.placeholder',
                )}
                className="bg-white rounded-l-none border-l-0"
                disabled={isAuthenticated}
              />
            </div>
            {errors.shopUrl && (
              <p className="text-red-500 text-sm mt-1">{errors.shopUrl.message}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-between">
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            <Button type="submit" size="lg" disabled={isRegisteringCredentials || isAuthenticated}>
              {isRegisteringCredentials
                ? t('setting.shops:apiSettings.authenticate.authenticating')
                : t('setting.shops:apiSettings.authenticate.button')}
            </Button>
          </div>
        </form>
      </div>

      {/* Success Dialog */}
      <Dialog open={successDialogOpen} onOpenChange={handleSuccessDialogClose}>
        <DialogContent className="text-center" showCloseButton={true}>
          <div className="flex justify-center mb-4 pt-4">
            <CheckCircleFilledIcon className="w-16 h-16 text-green-500" />
          </div>
          <DialogTitle>
            {t('setting.shops:apiSettings.authenticate.successDialog.title')}
          </DialogTitle>
          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full">
              <Button variant="outline" onClick={handleSuccessDialogClose}>
                {t('setting.shops:apiSettings.authenticate.successDialog.backToList')}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
