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
import type { InternalExportSettingDto } from '../../dtos/dto';
import { useDeleteExportSettingsMutation, useExportSettingsQuery } from '../../hooks';
import { ExportTabsList } from '../ExportTabsList';
import ExportSettingsDataTable from './ExportSettingsDataTable';

const ExportListSection: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    target?: InternalExportSettingDto;
  }>({
    open: false,
  });

  const offset = (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT;
  const { data, isLoading, isFetching, isError } = useExportSettingsQuery({
    offset,
    limit: DEFAULT_LIMIT,
  });
  const deleteExportSettingsMutation = useDeleteExportSettingsMutation();

  const exportSettings = data?.exportSettings ?? [];
  const totalCount = data?.totalCount ?? 0;

  const handleChangeTab = (value: string) => {
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_EXPORT_CREATE].path });
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleDelete = (row: InternalExportSettingDto) => {
    setDeleteDialog({ open: true, target: row });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.target) {
      setDeleteDialog({ open: false });
      return;
    }
    try {
      const response = await deleteExportSettingsMutation.mutateAsync({
        exportFormatIDs: [deleteDialog.target.exportFormatID],
      });
      const failed = response?.filter((item) => !item.deleted) ?? [];
      if (!response || failed.length > 0) {
        toast.error(t('setting.export:table.confirmDialog.error'));
      } else {
        toast.error(t('setting.export:table.confirmDialog.success'));
      }
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.export:table.confirmDialog.error')));
    } finally {
      setDeleteDialog({ open: false });
    }
  };

  if (isLoading || isFetching) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.export:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <FeatureCard className="max-md:mx-0 max-md:mb-24">
      <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <ExportTabsList active="list" />

          <TabsContent value="list" className="mt-6 max-md:mt-4">
            <ExportSettingsDataTable
              data={exportSettings}
              totalCount={totalCount}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              onDelete={handleDelete}
            />
          </TabsContent>
        </Tabs>
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog((prev) => ({ ...prev, open }))}
        title={t('setting.export:table.confirmDialog.title')}
        message={t('setting.export:table.confirmDialog.message')}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog((prev) => ({ ...prev, open: false }))}
        confirmText={t('setting.export:table.confirmDialog.confirm')}
        cancelText={t('setting.export:table.confirmDialog.cancel')}
        variant="danger"
        isLoading={deleteExportSettingsMutation.isPending}
        loadingText={t('common:deleting')}
      />
    </FeatureCard>
  );
};

export default ExportListSection;
