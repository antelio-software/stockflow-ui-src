import {
  AddIcon,
  Button,
  Checkbox,
  DataTable,
  DeleteIcon,
  DownloadIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
  toast,
} from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../../shared/layout/components/Loading';
import ConfirmDialog from '../../../../../shared/parts/ConfirmDialog';
import type { BlacklistDataName, InternalBlacklistRowDto } from '../../dtos/dtos';
import { useBlacklistsQuery } from '../../hooks';
import type { BlacklistSelection, BlacklistsTab, SearchBlacklistsFormType } from './types';

const toNarrow = (value?: string) => (value ? value.normalize('NFKC') : '');

const createColumns = (
  onDelete: (row: InternalBlacklistRowDto) => void,
): ColumnDef<InternalBlacklistRowDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => (
      <div className="w-full h-full flex items-center justify-center">
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label={t('setting.blacklists:table.checkbox.all')}
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="w-full h-full flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={t('setting.blacklists:table.checkbox.row')}
        />
      </div>
    ),
  },
  {
    accessorKey: 'dataName',
    header: () => (
      <span className="text-gray-500">{t('setting.blacklists:table.header.dataName')}</span>
    ),
    cell: ({ row }) => {
      const labelKey = row.original.dataName.toLowerCase();
      return (
        <span className="text-base text-gray-600">
          {toNarrow(t(`setting.blacklists:dataName.${labelKey}`))}
        </span>
      );
    },
  },
  {
    accessorKey: 'data',
    header: () => (
      <span className="text-gray-500">{t('setting.blacklists:table.header.data')}</span>
    ),
    cell: ({ row }) => (
      <span className="text-base text-gray-600">{toNarrow(row.original.data)}</span>
    ),
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: () => <div className="w-full" />,
    cell: ({ row }) => (
      <div className="w-full flex items-center justify-center">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="p-1 hover:bg-gray-100 rounded-full">
              <ViewMoreVerticalIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="p-1 w-24">
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                onClick={() => onDelete(row.original)}
              >
                <DeleteIcon className="h-4 w-4 mr-2" />
                <span className="ml-2">{t('setting.blacklists:table.action.delete')}</span>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
    enableSorting: false,
  },
];

type BlacklistsDataTableProps = {
  searchCondition: SearchBlacklistsFormType;
  selectedRows: BlacklistSelection[];
  setSelectedRows: (rows: BlacklistSelection[]) => void;
  onBulkDelete: (selection: BlacklistSelection[]) => Promise<void>;
  onDelete?: (blacklist: BlacklistSelection) => Promise<void>;
  isDeleting?: boolean;
  onExport: (params: { dataName?: BlacklistDataName; data?: string }) => Promise<void>;
  isExporting?: boolean;
  onChangeTab?: (tab: BlacklistsTab) => void;
};

const BlacklistsDataTable: React.FC<BlacklistsDataTableProps> = ({
  searchCondition,
  selectedRows,
  setSelectedRows,
  onBulkDelete,
  onDelete,
  isDeleting = false,
  onExport,
  isExporting = false,
  onChangeTab,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: searchCondition.limit ?? DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * (searchCondition.limit ?? DEFAULT_LIMIT),
    }),
    [searchCondition, currentPage],
  );

  const { data: blacklistResponse, isLoading, isFetching } = useBlacklistsQuery(apiSearchCondition);
  const blacklists = blacklistResponse?.blacklist ?? [];
  const totalCount = blacklistResponse?.totalCount ?? 0;

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    type: 'single' | 'bulk';
    target?: InternalBlacklistRowDto;
  }>({
    open: false,
    type: 'single',
  });

  const handleOpenRowDeleteDialog = useCallback((row: InternalBlacklistRowDto) => {
    setDeleteDialog({ open: true, type: 'single', target: row });
  }, []);

  const handleOpenBulkDeleteDialog = () => {
    if (selectedRows.length === 0) {
      toast.info(t('setting.blacklists:table.toolbar.bulkDeletePlaceholder'));
      return;
    }
    setDeleteDialog({ open: true, type: 'bulk' });
  };

  const columns = useMemo(
    () => createColumns(handleOpenRowDeleteDialog),
    [handleOpenRowDeleteDialog],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedRows([]);
  };

  const blacklistById = useMemo(
    () => new Map(blacklists.map((row) => [row.blacklistId, row])),
    [blacklists],
  );

  const handleRowSelectionChange = useCallback(
    (selected: Record<string, boolean>) => {
      const keys = Object.keys(selected).filter((key) => selected[key]);
      const selectedItems = keys
        .map((id) => blacklistById.get(id))
        .filter((row): row is InternalBlacklistRowDto => row !== undefined)
        .map((row) => ({ blacklistId: row.blacklistId, dataName: row.dataName }));
      setSelectedRows(selectedItems);
    },
    [blacklistById, setSelectedRows],
  );

  const handleCreateClick = () => {
    onChangeTab?.('new');
  };

  const handleBulkCreateClick = () => {
    onChangeTab?.('bulk');
  };

  const handleExportClick = async () => {
    await onExport({
      dataName: apiSearchCondition.dataName,
      data: apiSearchCondition.data,
    });
  };

  if (isLoading || isFetching) {
    return <Loading />;
  }

  const edgeColumnWidthClass =
    '[&_th:first-child]:w-[56px] [&_th:first-child]:min-w-[56px] [&_th:first-child]:max-w-[56px] [&_td:first-child]:w-[56px] [&_td:first-child]:min-w-[56px] [&_td:first-child]:max-w-[56px] [&_th:last-child]:w-[56px] [&_th:last-child]:min-w-[56px] [&_th:last-child]:max-w-[56px] [&_td:last-child]:w-[56px] [&_td:last-child]:min-w-[56px] [&_td:last-child]:max-w-[56px]';

  return (
    <>
      <div className={`blacklists-table ${edgeColumnWidthClass}`}>
        <DataTable
          data={blacklists}
          columns={columns}
          getRowId={(row: InternalBlacklistRowDto) => row.blacklistId}
          pageSize={apiSearchCondition.limit ?? DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          onRowSelectionChange={handleRowSelectionChange}
          toolbarContent={
            <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
              {selectedRows.length > 0 ? (
                <div className="flex items-center gap-3 max-md:flex-col max-md:items-start">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600 max-md:w-full"
                    onClick={handleOpenBulkDeleteDialog}
                  >
                    <DeleteIcon className="mr-2 h-4 w-4" />
                    {t('setting.blacklists:table.toolbar.bulkDelete')}
                  </Button>
                  <div className="text-gray-600">
                    {t('setting.blacklists:table.toolbar.selected', {
                      count: selectedRows.length,
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-base">
                  {t('setting.blacklists:table.toolbar.totalCount', { total: totalCount })}
                </div>
              )}

              <div className="flex items-center gap-2 max-md:w-full max-md:flex-col max-md:items-stretch">
                <div className="flex items-center gap-2 max-md:w-full">
                  <Button
                    size="sm"
                    onClick={handleCreateClick}
                    className="h-9 px-3 max-md:flex-1 max-md:min-w-0"
                  >
                    <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">{t('setting.blacklists:table.toolbar.create')}</span>
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleBulkCreateClick}
                    className="h-9 px-3 max-md:flex-1 max-md:min-w-0"
                  >
                    <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {t('setting.blacklists:table.toolbar.bulkCreate')}
                    </span>
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="md"
                  onClick={handleExportClick}
                  className="h-9 px-3 text-gray-500 max-md:w-full"
                  disabled={isExporting}
                >
                  <DownloadIcon className="mr-2 h-4 w-4 shrink-0 text-gray-500" />
                  <span className="truncate">{t('setting.blacklists:table.toolbar.export')}</span>
                </Button>
              </div>
            </div>
          }
        />
      </div>
      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog((prev) => ({ ...prev, open }))}
        title={t('setting.blacklists:table.confirmDialog.title')}
        message={
          deleteDialog.type === 'bulk'
            ? t('setting.blacklists:table.confirmDialog.bulkMessage', {
                count: selectedRows.length,
              })
            : t('setting.blacklists:table.confirmDialog.singleMessage')
        }
        onConfirm={() => {
          if (deleteDialog.type === 'bulk') {
            if (selectedRows.length > 0) {
              onBulkDelete(selectedRows).finally(() =>
                setDeleteDialog((prev) => ({ ...prev, open: false })),
              );
              return;
            }
          } else if (deleteDialog.target) {
            onDelete?.({
              blacklistId: deleteDialog.target.blacklistId,
              dataName: deleteDialog.target.dataName,
            }).finally(() => setDeleteDialog((prev) => ({ ...prev, open: false })));
            return;
          }
          setDeleteDialog((prev) => ({ ...prev, open: false }));
        }}
        onCancel={() => setDeleteDialog((prev) => ({ ...prev, open: false }))}
        confirmText={t('setting.blacklists:table.confirmDialog.confirm')}
        cancelText={t('setting.blacklists:table.confirmDialog.cancel')}
        variant="danger"
        isLoading={isDeleting}
        loadingText={t('common:deleting')}
      />
    </>
  );
};

export default BlacklistsDataTable;
