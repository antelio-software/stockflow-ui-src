import { Tabs, TabsContent, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../../shared/hooks/usePageHistoryState';
import { FeatureCard } from '../../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../../shared/layout/components/Loading';
import ConfirmDialog from '../../../../../shared/parts/ConfirmDialog';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import type { DeliveryMethodListRow, InternalDeliveryMethodDto } from '../../dtos/dto';
import {
  useCommonTransportersQuery,
  useDeleteDeliveryMethodsMutation,
  useDeliveryMethodsQuery,
} from '../../hooks';
import { DeliveryMethodsTabsList } from '../DeliveryMethodsTabsList';
import DeliveryMethodsDataTable from './DeliveryMethodsDataTable';

const DeliveryMethodsListSection: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    target?: InternalDeliveryMethodDto;
  }>({
    open: false,
  });

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isFetching, isError } = useDeliveryMethodsQuery({
    offset,
    limit: DEFAULT_LIMIT,
  });
  const { data: commonTransporters = [], isLoading: isCommonTransportersLoading } =
    useCommonTransportersQuery();
  const deleteDeliveryMethodsMutation = useDeleteDeliveryMethodsMutation();

  const transporters = data?.transporters ?? [];
  const totalCount = data?.totalCount ?? 0;
  const commonRows: DeliveryMethodListRow[] = commonTransporters.map((row) => ({
    ...row,
    isCommonData: true as const,
  }));
  const tableData: DeliveryMethodListRow[] = [...transporters, ...commonRows];
  const displayTotalCount = commonRows.length + totalCount;

  const handleChangeTab = (value: string) => {
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS_CREATE].path });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCreate = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS_CREATE].path });
  };

  const handleDelete = (row: InternalDeliveryMethodDto) => {
    setDeleteDialog({ open: true, target: row });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.target) {
      setDeleteDialog({ open: false });
      return;
    }
    try {
      const response = await deleteDeliveryMethodsMutation.mutateAsync({
        transporterExchanges: [
          {
            custShopCode: deleteDialog.target.custShopCode,
            transporterNameFrom: deleteDialog.target.transporterNameFrom,
          },
        ],
      });
      const failed = response?.filter((item) => !item.deleted) ?? [];
      if (!response || failed.length > 0) {
        toast.error(t('setting.delivery-methods:table.confirmDialog.error'));
      } else {
        toast.error(t('setting.delivery-methods:table.confirmDialog.success'));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.delivery-methods:table.confirmDialog.error')));
    } finally {
      setDeleteDialog({ open: false });
    }
  };

  if (isLoading || isFetching || isCommonTransportersLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.delivery-methods:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <FeatureCard className="max-md:mx-3">
      <div className="p-3 flex flex-col gap-4 md:p-6 md:gap-6">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <DeliveryMethodsTabsList active="list" />

          <TabsContent value="list" className="mt-4 md:mt-6">
            <DeliveryMethodsDataTable
              data={tableData}
              totalCount={displayTotalCount}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              onDelete={handleDelete}
              onCreate={handleCreate}
            />
          </TabsContent>
        </Tabs>
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog((prev) => ({ ...prev, open }))}
        title={t('setting.delivery-methods:table.confirmDialog.title')}
        message={t('setting.delivery-methods:table.confirmDialog.message')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog((prev) => ({ ...prev, open: false }))}
        confirmText={t('setting.delivery-methods:table.confirmDialog.confirm')}
        cancelText={t('setting.delivery-methods:table.confirmDialog.cancel')}
        variant="danger"
        isLoading={deleteDeliveryMethodsMutation.isPending}
        loadingText={t('common:deleting')}
      />
    </FeatureCard>
  );
};

export default DeliveryMethodsListSection;
