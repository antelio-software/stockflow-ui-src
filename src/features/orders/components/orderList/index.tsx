import { toast } from '@acme/design-system';

import { t } from 'i18next';
import { useState } from 'react';

import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import type { ApiError } from '../../../../utils/axiosUtil';
import type { InternalSetWaitForConfirmECOrdersRequestDto } from '../../dtos/ec-order-dto';
import type { SearchOrdersConditionFormType } from '../../form/order-create-form';
import { useOrderMutation } from '../../hooks';
import OrderDataTable from './OrderDataTable';
import SearchOrderForm from './SearchOrderForm';

interface OrderListProps {
  defaultSearchCondition?: SearchOrdersConditionFormType;
}

export type EcOrderShopMapType = {
  orderNo: string;
  custShopCode: string;
};

export const OrderList: React.FC<OrderListProps> = ({ defaultSearchCondition }) => {
  const { bulkDeleteOrders, isDeleting, bulkUpdateWaitForConfirmOrders, isSettingWaitForConfirm } =
    useOrderMutation();

  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchOrdersConditionFormType>(defaultSearchCondition ?? {});
  const [selectedEcOrders, setSelectedEcOrders] = useState<EcOrderShopMapType[]>([]);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    message: string;
    ecOrderMaps: EcOrderShopMapType[];
    type: 'bulk' | 'single';
  }>({
    open: false,
    message: '',
    ecOrderMaps: [],
    type: 'bulk',
  });

  const [updatePendingDialog, setUpdatePendingDialog] = useState<{
    open: boolean;
    message: string;
    ecOrderMaps: EcOrderShopMapType[];
    operationType: 'resolvePending' | 'waiteForConfirm';
  }>({
    open: false,
    message: '',
    ecOrderMaps: [],
    operationType: 'resolvePending',
  });

  const handleDelete = async () => {
    bulkDeleteOrders(
      { ecOrders: deleteConfirmDialog.ecOrderMaps },
      {
        onSuccess: () => {
          if (deleteConfirmDialog.type === 'bulk') {
            setSelectedEcOrders([]);
          }
          setDeleteConfirmDialog({ open: false, message: '', ecOrderMaps: [], type: 'bulk' });
          toast.success(t('order.list:deleteConfirmDialog.successMessage'));
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('order.list:deleteConfirmDialog.errorMessage'));
          }
          setDeleteConfirmDialog((prev) => ({ ...prev, open: false }));
        },
      },
    );
  };

  const handleUpdatePending = async () => {
    const waitForConfirmFlag = updatePendingDialog.operationType === 'waiteForConfirm';
    const requestData: InternalSetWaitForConfirmECOrdersRequestDto = {
      waitForConfirmFlag,
      ecOrders: updatePendingDialog.ecOrderMaps.map((ecOrder) => ({
        orderNo: ecOrder.orderNo,
        custShopCode: ecOrder.custShopCode,
      })),
    };

    bulkUpdateWaitForConfirmOrders(requestData, {
      onSuccess: (response) => {
        const failed = Array.isArray(response) ? response.filter((item) => !item.success) : [];

        if (failed.length > 0) {
          const errorMessage =
            failed
              .map((item) => item.error?.message)
              .filter((message): message is string => Boolean(message))
              .join('\n') ||
            t(`order.list:updatePendingDialog.${updatePendingDialog.operationType}.errorMessage`);
          toast.error(errorMessage);
          setUpdatePendingDialog((prev) => ({ ...prev, open: false }));
          return;
        }

        setSelectedEcOrders([]);
        setUpdatePendingDialog({
          open: false,
          message: '',
          ecOrderMaps: [],
          operationType: 'resolvePending',
        });
        toast.success(
          t(`order.list:updatePendingDialog.${updatePendingDialog.operationType}.successMessage`),
        );
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(
            t(`order.list:updatePendingDialog.${updatePendingDialog.operationType}.errorMessage`),
          );
        }
        setUpdatePendingDialog((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleSearch = (formData: SearchOrdersConditionFormType) => {
    commitFormState(formData);
  };

  const handleOpenDeleteDialog = (ecOrderMap: EcOrderShopMapType) => {
    setDeleteConfirmDialog({
      open: true,
      message: t('order.list:deleteConfirmDialog.singleOrderConfirmMessage', {
        orderNo: ecOrderMap.orderNo,
      }),
      ecOrderMaps: [ecOrderMap],
      type: 'single',
    });
  };

  const handleBulkDelete = () => {
    setDeleteConfirmDialog({
      open: true,
      message: t('order.list:deleteConfirmDialog.message'),
      ecOrderMaps: selectedEcOrders,
      type: 'bulk',
    });
  };

  const handleOpenPendingDialog = (operationType: 'resolvePending' | 'waiteForConfirm') => {
    setUpdatePendingDialog({
      open: true,
      message: t(`order.list:updatePendingDialog.${operationType}.message`),
      ecOrderMaps: selectedEcOrders,
      operationType,
    });
  };
  return (
    <div className="shadow-none border-none mx-6 max-md:mx-0 max-md:mb-24">
      <div className="bg-white rounded-2xl shadow-none">
        <div className="p-6 max-md:p-4">
          <SearchOrderForm
            searchCondition={searchCondition}
            setSearchCondition={setSearchCondition}
            onSearch={handleSearch}
          />
        </div>
        <div className="border-t border-gray-100 px-6 pb-4 pt-0 max-md:px-4 max-md:pb-3 max-md:pt-0">
          <OrderDataTable
            searchCondition={apiSearchCondition}
            setSelectedEcOrders={setSelectedEcOrders}
            selectedEcOrders={selectedEcOrders}
            onBulkDelete={handleBulkDelete}
            onDeleteOrder={handleOpenDeleteDialog}
            onUpdatePending={handleOpenPendingDialog}
          />
        </div>
      </div>

      <ConfirmDialog
        open={deleteConfirmDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteConfirmDialog({
              open: false,
              message: '',
              ecOrderMaps: [],
              type: 'bulk',
            });
          }
        }}
        title={t('order.list:deleteConfirmDialog.title')}
        message={deleteConfirmDialog.message}
        onConfirm={handleDelete}
        confirmText={t('order.list:deleteConfirmDialog.confirmButton')}
        cancelText={t('order.list:deleteConfirmDialog.cancelButton')}
        isLoading={isDeleting}
        loadingText={t('common:deleting')}
        variant="danger"
      />

      <ConfirmDialog
        open={updatePendingDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setUpdatePendingDialog({
              open: false,
              message: '',
              ecOrderMaps: [],
              operationType: updatePendingDialog.operationType,
            });
          }
        }}
        title={t(`order.list:updatePendingDialog.${updatePendingDialog.operationType}.title`)}
        message={updatePendingDialog.message}
        onConfirm={handleUpdatePending}
        confirmText={t(
          `order.list:updatePendingDialog.${updatePendingDialog.operationType}.confirmButton`,
        )}
        cancelText={t(
          `order.list:updatePendingDialog.${updatePendingDialog.operationType}.cancelButton`,
        )}
        isLoading={isSettingWaitForConfirm}
        loadingText={t('common:processing')}
        variant={updatePendingDialog.operationType === 'resolvePending' ? 'info' : 'danger'}
      />
    </div>
  );
};
