import { Tabs, TabsContent, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useMemo, useState } from 'react';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { FeatureCard } from '../../../../../shared/layout/components/FeatureCard';
import { generateCsvFileName } from '../../../../../shared/utils/csvDownload';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import type {
  InternalDeleteBlacklistItemDto,
  InternalDeleteBlacklistResponseDto,
  InternalExportBlacklistRequestDto,
} from '../../dtos/dtos';
import { useDeleteBlacklistsMutation, useExportBlacklistsMutation } from '../../hooks';
import { BlacklistsTabsList } from '../BlacklistsTabsList';
import BlacklistsDataTable from './BlacklistsDataTable';
import SearchBlacklistsForm from './SearchBlacklistsForm';
import type { BlacklistSelection, SearchBlacklistsFormType } from './types';
import { DEFAULT_BLACKLIST_SEARCH_CONDITION } from './types';

export const BlacklistsSection: React.FC = () => {
  const navigate = useNavigate();
  const [searchCondition, setSearchCondition] = useState<SearchBlacklistsFormType>(
    DEFAULT_BLACKLIST_SEARCH_CONDITION,
  );
  const [appliedCondition, setAppliedCondition] = useState<SearchBlacklistsFormType>(
    DEFAULT_BLACKLIST_SEARCH_CONDITION,
  );
  const [selectedRows, setSelectedRows] = useState<BlacklistSelection[]>([]);

  const [tableKey, setTableKey] = useState(0);
  const deleteBlacklistsMutation = useDeleteBlacklistsMutation();
  const exportBlacklistsMutation = useExportBlacklistsMutation();

  const handleSearch = () => {
    setAppliedCondition({
      ...searchCondition,
      offset: 0,
      limit: searchCondition.limit ?? DEFAULT_BLACKLIST_SEARCH_CONDITION.limit,
    });
    setSelectedRows([]);
    setTableKey((prev) => prev + 1);
  };

  const dataTableKey = useMemo(
    () => `${tableKey}-${appliedCondition.offset ?? 0}`,
    [tableKey, appliedCondition.offset],
  );

  const handleDeleteRequest = async (
    items: InternalDeleteBlacklistItemDto[],
  ): Promise<InternalDeleteBlacklistResponseDto | undefined> => {
    if (items.length === 0) return undefined;
    try {
      const response = await deleteBlacklistsMutation.mutateAsync({ blacklist: items });
      const failed = response.filter((item) => !item.deleted);
      if (failed.length > 0) {
        toast.error(t('setting.blacklists:table.confirmDialog.partialError'));
      } else {
        toast.error(t('setting.blacklists:table.confirmDialog.success'));
      }
      return failed;
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.blacklists:table.confirmDialog.error')));
      throw error;
    }
  };

  const handleBulkDelete = async (selection: BlacklistSelection[]) => {
    if (selection.length === 0) return;
    const failed = await handleDeleteRequest(selection);
    if (!failed) return;

    if (failed.length > 0) {
      setSelectedRows(failed.map(({ blacklistId, dataName }) => ({ blacklistId, dataName })));
      return;
    }
    setSelectedRows([]);
  };

  const handleDelete = async (blacklist: BlacklistSelection) => {
    const failed = await handleDeleteRequest([blacklist]);
    if (!failed) return;

    if (failed.length > 0) {
      return;
    }
    setSelectedRows((prev) => prev.filter((row) => row.blacklistId !== blacklist.blacklistId));
  };

  const handleExport = async (params: InternalExportBlacklistRequestDto) => {
    try {
      const blob = await exportBlacklistsMutation.mutateAsync(params);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = generateCsvFileName(
        t('setting.blacklists:table.toolbar.exportFileName'),
        t('setting.blacklists:title'),
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success(t('setting.blacklists:table.toolbar.exportSuccess'));
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.blacklists:table.toolbar.exportError')));
    }
  };

  const handleChangeTab = (value: string) => {
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS_CREATE].path });
      return;
    }
    if (value === 'bulk') {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS_BULK].path });
    }
  };

  return (
    <FeatureCard className="max-md:mx-0">
      <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
        <Tabs value="list" onValueChange={handleChangeTab}>
          <BlacklistsTabsList active="list" />

          <TabsContent value="list" className="mt-6 max-md:mt-4">
            <div className="space-y-6">
              <SearchBlacklistsForm
                searchCondition={searchCondition}
                setSearchCondition={setSearchCondition}
                onSearch={handleSearch}
              />

              <BlacklistsDataTable
                key={dataTableKey}
                searchCondition={appliedCondition}
                selectedRows={selectedRows}
                setSelectedRows={setSelectedRows}
                onBulkDelete={handleBulkDelete}
                onDelete={handleDelete}
                isDeleting={deleteBlacklistsMutation.isPending}
                onExport={handleExport}
                isExporting={exportBlacklistsMutation.isPending}
                onChangeTab={(tab) => handleChangeTab(tab)}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </FeatureCard>
  );
};

export default BlacklistsSection;
