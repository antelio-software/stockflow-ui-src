import { Button, toast } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useState } from 'react';
import ConfirmDialog from '../../../../../shared/parts/ConfirmDialog';
import type { ApiError } from '../../../../../utils/axiosUtil';
import { useDeleteIntegrationSettings } from '../../hooks';

interface ApiDisconnectButtonProps {
  custShopCode: string;
  disabled?: boolean;
}

export const ApiDisconnectButton: React.FC<ApiDisconnectButtonProps> = ({
  custShopCode,
  disabled = false,
}) => {
  const { mutate: deleteSettings, isPending: isDisconnecting } = useDeleteIntegrationSettings();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const executeDisconnect = () => {
    deleteSettings(custShopCode, {
      onSuccess: () => {
        toast.success(t('setting.shops:apiSettings.disconnect.success'));
        setIsConfirmOpen(false);
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(error.message || t('setting.shops:apiSettings.disconnect.error'));
        }
        setIsConfirmOpen(false);
      },
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsConfirmOpen(true)}
        disabled={disabled || isDisconnecting}
        className={
          disabled || isDisconnecting
            ? ''
            : 'text-red-500 border-red-500 hover:border-red-600 hover:text-red-600'
        }
      >
        {t('setting.shops:apiSettings.disconnect.button')}
      </Button>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t('setting.shops:apiSettings.disconnect.confirm.title')}
        message={t('setting.shops:apiSettings.disconnect.confirm.message')}
        onConfirm={executeDisconnect}
        confirmText={t('setting.shops:apiSettings.disconnect.confirm.delete')}
        cancelText={t('setting.shops:apiSettings.disconnect.confirm.cancel')}
        isLoading={isDisconnecting}
        loadingText={t('common:deleting')}
        variant="danger"
      />
    </>
  );
};
