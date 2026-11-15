import { toast } from '@acme/design-system';
import { useQueryClient } from '@tanstack/react-query';

import { t } from 'i18next';
import { useState } from 'react';

import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import ConfirmDialog from '../../../../shared/parts/ConfirmDialog';
import type { ApiError } from '../../../../utils/axiosUtil';
import type {
  InternalSetWaitForConfirmECOrdersRequestDto,
  InternalSetWaitForConfirmECOrdersResponseDto,
} from '../../../orders/dtos/ec-order-dto';
import { useOrderMutation } from '../../../orders/hooks';
import DeliveryInstructionDataTable from './DeliveryInstructionDataTable';
import SearchDeliveryInstructionForm from './SearchDeliveryInstructionForm';
import type { DeliveryInstructionSelection, SearchDeliveryInstructionFormType } from './types';
import { DEFAULT_DELIVERY_SEARCH_CONDITION } from './types';

interface DeliveryInstructionListProps {
  defaultSearchCondition?: SearchDeliveryInstructionFormType;
}

export const DeliveryInstructionList: React.FC<DeliveryInstructionListProps> = ({
  defaultSearchCondition,
}) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchDeliveryInstructionFormType>(
    defaultSearchCondition ?? DEFAULT_DELIVERY_SEARCH_CONDITION,
  );
  const [selectedInstructions, setSelectedInstructions] = useState<DeliveryInstructionSelection[]>(
    [],
  );
  const queryClient = useQueryClient();
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    ecOrders: DeliveryInstructionSelection[];
    type: 'single' | 'bulk';
  }>({
    open: false,
    ecOrders: [],
    type: 'bulk',
  });

  const [updatePendingDialog, setUpdatePendingDialog] = useState<{
    open: boolean;
    selection: DeliveryInstructionSelection[];
    operationType: 'resolvePending' | 'waiteForConfirm';
  }>({
    open: false,
    selection: [],
    operationType: 'resolvePending',
  });

  const { bulkDeleteOrders, isDeleting, bulkUpdateWaitForConfirmOrders, isSettingWaitForConfirm } =
    useOrderMutation();
  const handleSearch = (condition: SearchDeliveryInstructionFormType) => {
    commitFormState({
      ...condition,
      limit: condition.limit ?? DEFAULT_DELIVERY_SEARCH_CONDITION.limit,
      offset: 0,
    });
  };

  const handleOpenBulkDelete = (selection: DeliveryInstructionSelection[]) => {
    if (selection.length === 0) return;
    setDeleteDialog({
      open: true,
      ecOrders: selection,
      type: 'bulk',
    });
  };

  const handleOpenSingleDelete = (orderNo: string, custShopCode: string) => {
    setDeleteDialog({
      open: true,
      ecOrders: [{ orderNo, custShopCode }],
      type: 'single',
    });
  };

  const handleOpenUpdatePendingDialog = (
    operationType: 'resolvePending' | 'waiteForConfirm',
    selection: DeliveryInstructionSelection[],
  ) => {
    if (selection.length === 0) return;
    setUpdatePendingDialog({
      open: true,
      selection,
      operationType,
    });
  };

  const handleConfirmUpdatePending = () => {
    const { selection, operationType } = updatePendingDialog;
    if (selection.length === 0) {
      setUpdatePendingDialog({ open: false, selection: [], operationType: 'resolvePending' });
      return;
    }

    const waitForConfirmFlag = operationType === 'waiteForConfirm';
    const requestData: InternalSetWaitForConfirmECOrdersRequestDto = {
      waitForConfirmFlag,
      ecOrders: selection.map((item) => ({
        orderNo: item.orderNo,
        custShopCode: item.custShopCode,
      })),
    };

    bulkUpdateWaitForConfirmOrders(requestData, {
      onSuccess: (response: InternalSetWaitForConfirmECOrdersResponseDto[]) => {
        const failed = Array.isArray(response) ? response.filter((item) => !item.success) : [];

        if (failed.length > 0) {
          const errorMessage =
            failed
              .map((item) => item.error?.message)
              .filter((message): message is string => Boolean(message))
              .join('\n') || t('delivery.list:notifications.bulkDelete.error');
          toast.error(errorMessage);
          setUpdatePendingDialog((prev) => ({ ...prev, open: false }));
          return;
        }

        void queryClient.invalidateQueries({ queryKey: queryKeys.deliveries.all() });
        setSelectedInstructions([]);
        setUpdatePendingDialog({
          open: false,
          selection: [],
          operationType: 'resolvePending',
        });
        toast.success(
          operationType === 'waiteForConfirm'
            ? t('order.list:updatePendingDialog.waiteForConfirm.successMessage')
            : t('order.list:updatePendingDialog.resolvePending.successMessage'),
        );
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(
            operationType === 'waiteForConfirm'
              ? t('order.list:updatePendingDialog.waiteForConfirm.errorMessage')
              : t('order.list:updatePendingDialog.resolvePending.errorMessage'),
          );
        }
        setUpdatePendingDialog((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleCloseDialog = () => {
    setDeleteDialog({ open: false, ecOrders: [], type: 'bulk' });
  };

  const handleConfirmDelete = () => {
    const { ecOrders } = deleteDialog;
    if (ecOrders.length === 0) {
      handleCloseDialog();
      return;
    }

    bulkDeleteOrders(
      {
        ecOrders: ecOrders.map((item) => ({
          orderNo: item.orderNo,
          custShopCode: item.custShopCode,
        })),
      },
      {
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.deliveries.all() });
          if (deleteDialog.type === 'single') {
            const target = ecOrders[0];
            toast.success(
              t('delivery.list:notifications.delete.success', { orderNo: target.orderNo }),
            );
            setSelectedInstructions((prev) =>
              prev.filter((item) => item.orderNo !== target.orderNo),
            );
          } else {
            toast.success(
              t('delivery.list:notifications.bulkDelete.success', {
                count: ecOrders.length,
              }),
            );
            setSelectedInstructions([]);
          }
          handleCloseDialog();
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(
              deleteDialog.type === 'single'
                ? t('delivery.list:notifications.delete.error')
                : t('delivery.list:notifications.bulkDelete.error'),
            );
          }
        },
      },
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <SearchDeliveryInstructionForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />
      <div className="mt-6">
        <DeliveryInstructionDataTable
          searchCondition={apiSearchCondition}
          selectedInstructions={selectedInstructions}
          setSelectedInstructions={setSelectedInstructions}
          onBulkDelete={handleOpenBulkDelete}
          onBulkClearWaitForConfirm={(selection) =>
            handleOpenUpdatePendingDialog('resolvePending', selection)
          }
          onBulkSetWaitForConfirm={(selection) =>
            handleOpenUpdatePendingDialog('waiteForConfirm', selection)
          }
          onDeleteInstruction={handleOpenSingleDelete}
          isDeleting={isDeleting}
          isSettingWaitForConfirm={isSettingWaitForConfirm}
        />
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseDialog();
          }
        }}
        title={t('delivery.list:deleteConfirmDialog.title')}
        message={
          deleteDialog.type === 'bulk'
            ? t('delivery.list:deleteConfirmDialog.bulk.message', {
                count: deleteDialog.ecOrders.length,
              })
            : t('delivery.list:deleteConfirmDialog.single.message', {
                orderNo: deleteDialog.ecOrders[0]?.orderNo ?? '',
              })
        }
        onConfirm={handleConfirmDelete}
        confirmText={t('delivery.list:deleteConfirmDialog.confirmButton')}
        cancelText={t('delivery.list:deleteConfirmDialog.cancelButton')}
        isLoading={isDeleting}
        loadingText={t('common:processing')}
      />

      <ConfirmDialog
        open={updatePendingDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setUpdatePendingDialog({
              open: false,
              selection: [],
              operationType: updatePendingDialog.operationType,
            });
          }
        }}
        title={t(`delivery.list:updatePendingDialog.${updatePendingDialog.operationType}.title`)}
        message={t(
          `delivery.list:updatePendingDialog.${updatePendingDialog.operationType}.message`,
        )}
        onConfirm={handleConfirmUpdatePending}
        confirmText={t(
          `delivery.list:updatePendingDialog.${updatePendingDialog.operationType}.confirmButton`,
        )}
        cancelText={t(
          `delivery.list:updatePendingDialog.${updatePendingDialog.operationType}.cancelButton`,
        )}
        isLoading={isSettingWaitForConfirm}
        loadingText={t('common:processing')}
        variant={updatePendingDialog.operationType === 'resolvePending' ? 'info' : 'danger'}
      />
    </div>
  );
};

export default DeliveryInstructionList;
