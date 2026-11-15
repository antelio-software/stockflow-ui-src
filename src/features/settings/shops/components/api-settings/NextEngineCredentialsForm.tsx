import {
  Badge,
  Button,
  CheckCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useState } from 'react';
import nextEngineIcon from '../../../../../assets/nextEngineIcon.svg';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../../../utils/axiosUtil';
import type { ApiIntegrationSettings } from '../../api-integration-settings';
import {
  useNextEngineCredentialsQuery,
  useNextEngineWarehousesQuery,
  useRegisterNextEngineWarehouseCredentials,
} from '../../hooks';
import { ApiDisconnectButton } from './ApiDisconnectButton';
import { ApiIntegrationStatusBadge } from './ApiIntegrationStatusBadge';

interface NextEngineCredentialsFormProps {
  custShopCode: string;
  integrationSettings: ApiIntegrationSettings;
}

export const NextEngineCredentialsForm: React.FC<NextEngineCredentialsFormProps> = ({
  custShopCode,
  integrationSettings,
}) => {
  const navigate = useNavigate();
  const { data: credentials } = useNextEngineCredentialsQuery(custShopCode);

  const isAuthenticated =
    !!(credentials?.warehouseId && credentials?.warehouseName) ||
    !!(credentials?.loginCompleted && credentials?.warehouseNotRegistered);

  const { data: warehousesData, isLoading: isLoadingWarehouses } = useNextEngineWarehousesQuery(
    custShopCode,
    isAuthenticated,
  );
  const { mutate: registerWarehouse, isPending: isRegisteringWarehouse } =
    useRegisterNextEngineWarehouseCredentials();

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>(
    credentials?.warehouseId || '',
  );
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  useEffect(() => {
    if (credentials?.warehouseId) {
      setSelectedWarehouseId(credentials.warehouseId);
    }
  }, [credentials?.warehouseId]);

  const handleLogin = () => {
    const nextEngineClientId = import.meta.env.VITE_EC_API_NEXTENGINE_CLIENT_ID || '';
    if (!nextEngineClientId) {
      toast.error(
        t('setting.shops:apiSettings.malls.nextEngine.authenticate.errors.clientIdNotSet'),
      );
      return;
    }
    const redirectUri = `${window.location.origin}/ec_api/NextEngine/callback`;

    sessionStorage.setItem('nextEngineCustShopCode', custShopCode);
    const nextEngineAuthUrl = `https://base.next-engine.org/users/sign_in?client_id=${nextEngineClientId}&redirect_uri=${encodeURIComponent(redirectUri)}&CustShopCode=${custShopCode}`;
    window.location.href = nextEngineAuthUrl;
  };

  const handleWarehouseAuthenticate = () => {
    if (!selectedWarehouseId) {
      toast.error(t('setting.shops:apiSettings.warehouse.error.noWarehouseSelected'));
      return;
    }

    const selectedWarehouse = warehousesData?.warehouses.find(
      (w) => w.warehouseId === selectedWarehouseId,
    );
    if (!selectedWarehouse) {
      toast.error(t('setting.shops:apiSettings.warehouse.error.invalidWarehouse'));
      return;
    }

    registerWarehouse(
      {
        custShopCode,
        params: {
          warehouseId: selectedWarehouse.warehouseId,
          warehouseName: selectedWarehouse.warehouseName,
        },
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

  const isWarehouseRegistered = !!(credentials?.warehouseId && credentials?.warehouseName);
  const warehouseOptions = (() => {
    const options = warehousesData?.warehouses ?? [];
    if (
      isWarehouseRegistered &&
      credentials?.warehouseId &&
      credentials?.warehouseName &&
      !options.some((w) => w.warehouseId === credentials.warehouseId)
    ) {
      return [
        ...options,
        {
          warehouseId: credentials.warehouseId,
          warehouseName: credentials.warehouseName,
        },
      ];
    }
    return options;
  })();
  const showWarehouseSection =
    isAuthenticated && (isWarehouseRegistered || warehouseOptions.length > 0);

  return (
    <>
      <div className="p-4 border border-gray-200 mt-4 rounded-md">
        {}
        <div className="flex items-center gap-2 mb-6">
          <ApiIntegrationStatusBadge
            apiIntegrationSettingStatus={integrationSettings.apiIntegrationSettingStatus}
          />
          <span className="flex items-center gap-1 font-semibold text-lg">
            {t('setting.shops:apiSettings.sections.authentication')}
            <HintTooltipAuto
              i18nKey="setting.shops:apiSettings.sections.authentication"
              fallbackHintKey="integrationNextEngine.apiCredentialsForm"
            />
          </span>
        </div>

        <div className="space-y-6">
          {}
          <div className="flex justify-start">
            <button
              type="button"
              onClick={handleLogin}
              disabled={isAuthenticated && isWarehouseRegistered}
              className={`inline-flex h-10 w-[123px] shrink-0 items-stretch overflow-hidden rounded-full border border-blue-500 bg-blue-500 transition-opacity ${isAuthenticated && isWarehouseRegistered ? 'cursor-not-allowed opacity-50' : 'hover:opacity-90'}`}
            >
              <span className="flex w-10 shrink-0 items-center justify-center">
                <img
                  src={nextEngineIcon}
                  alt=""
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden
                />
              </span>
              <span className="flex min-w-0 flex-1 items-center justify-center border-l border-blue-500 bg-white">
                <span className="truncate text-sm font-medium text-blue-600">
                  {t('setting.shops:apiSettings.authenticate.loginButton')}
                </span>
              </span>
            </button>
          </div>

          {}
          {showWarehouseSection && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="warehouse" className="text-base mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('setting.shops:apiSettings.fields.warehouse.label')}
                    <HintTooltipAuto
                      i18nKey="setting.shops:apiSettings.fields.warehouse.label"
                      fallbackHintKey="integrationNextEngine.warehouseId"
                    />
                  </span>
                </Label>
                <Select
                  value={selectedWarehouseId}
                  onValueChange={setSelectedWarehouseId}
                  disabled={isLoadingWarehouses || isWarehouseRegistered}
                >
                  <SelectTrigger id="warehouse" className="bg-white">
                    <SelectValue
                      placeholder={t('setting.shops:apiSettings.fields.warehouse.placeholder')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouseOptions.map((warehouse) => (
                      <SelectItem key={warehouse.warehouseId} value={warehouse.warehouseId}>
                        {warehouse.warehouseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ApiDisconnectButton custShopCode={custShopCode} disabled={!isAuthenticated} />
            <Button
              type="button"
              onClick={handleWarehouseAuthenticate}
              disabled={
                !showWarehouseSection ||
                !selectedWarehouseId ||
                isRegisteringWarehouse ||
                isWarehouseRegistered
              }
            >
              {t('setting.shops:apiSettings.authenticate.button')}
            </Button>
          </div>
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="text-center" showCloseButton={true}>
          <div className="flex justify-center mb-4">
            <CheckCircleFilledIcon className="w-16 h-16 text-green-500" />
          </div>
          <DialogTitle>{t('setting.shops:apiSettings.warehouse.success.title')}</DialogTitle>
          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full">
              <Button
                variant="outline"
                onClick={() => {
                  setSuccessDialogOpen(false);
                  navigate({
                    to: PageDef[PageEnum.SETTINGS_SHOPS].path,
                  });
                }}
              >
                {t('setting.shops:apiSettings.warehouse.success.back')}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
