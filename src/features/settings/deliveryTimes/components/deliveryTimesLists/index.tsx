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
import type { DeliveryTimeExchangeListRow, InternalDeliveryTimeExchangeDto } from '../../dtos/dto';
import {
  useCommonDeliveryTimesQuery,
  useDeleteDeliveryTimeExchangesMutation,
  useDeliveryTimeExchangesQuery,
} from '../../hooks';
import { DeliveryTimesTabsList } from '../DeliveryTimesTabsList';
import DeliveryTimesDataTable from './DeliveryTimesDataTable';

const DeliveryTimesListSection: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    target?: InternalDeliveryTimeExchangeDto;
  }>({
    open: false,
  });

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isFetching, isError } = useDeliveryTimeExchangesQuery({
    offset,
    limit: DEFAULT_LIMIT,
  });
  const { data: commonDeliveryTimes = [], isLoading: isCommonDeliveryTimesLoading } =
    useCommonDeliveryTimesQuery();
  const deleteDeliveryTimesMutation = useDeleteDeliveryTimeExchangesMutation();

  const deliveryTimes = data?.deliveryTimes ?? [];
  const totalCount = data?.totalCount ?? 0;
  const commonRows: DeliveryTimeExchangeListRow[] = commonDeliveryTimes.map((row) => ({
    ...row,
    isCommonData: true as const,
  }));
  const tableData: DeliveryTimeExchangeListRow[] = [...deliveryTimes, ...commonRows];
  const displayTotalCount = commonRows.length + totalCount;

  const handleChangeTab = (value: string) => {
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES_CREATE].path });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCreate = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES_CREATE].path });
  };

  const handleDelete = (row: InternalDeliveryTimeExchangeDto) => {
    setDeleteDialog({ open: true, target: row });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.target) {
      setDeleteDialog({ open: false });
      return;
    }
    try {
      const response = await deleteDeliveryTimesMutation.mutateAsync({
        deliveryTimeExchanges: [
          {
            custShopCode: deleteDialog.target.custShopCode,
            transporterCode: deleteDialog.target.transporterCode,
            deliveryTimeNameFrom: deleteDialog.target.deliveryTimeNameFrom,
          },
        ],
      });
      const failed = response?.filter((item) => !item.deleted) ?? [];
      if (!response || failed.length > 0) {
        toast.error(t('setting.delivery-times:table.confirmDialog.error'));
      } else {
        toast.error(t('setting.delivery-times:table.confirmDialog.success'));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.delivery-times:table.confirmDialog.error')));
    } finally {
      setDeleteDialog({ open: false });
    }
  };

  if (isLoading || isFetching || isCommonDeliveryTimesLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.delivery-times:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <FeatureCard className="max-sm:mx-0">
      <div className="px-4 py-6 flex flex-col gap-4 md:p-6 md:gap-6">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <DeliveryTimesTabsList active="list" />

          <TabsContent value="list" className="mt-4 md:mt-6">
            <DeliveryTimesDataTable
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
        title={t('setting.delivery-times:table.confirmDialog.title')}
        message={t('setting.delivery-times:table.confirmDialog.message')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog((prev) => ({ ...prev, open: false }))}
        confirmText={t('setting.delivery-times:table.confirmDialog.confirm')}
        cancelText={t('setting.delivery-times:table.confirmDialog.cancel')}
        variant="danger"
        isLoading={deleteDeliveryTimesMutation.isPending}
        loadingText={t('common:deleting')}
      />
    </FeatureCard>
  );
};

export default DeliveryTimesListSection;
