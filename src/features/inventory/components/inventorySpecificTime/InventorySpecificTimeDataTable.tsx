import {
  BarcodeIcon,
  Button,
  DataTable,
  type DataTableProps,
  DownloadIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
  toast,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import type {
  InternalCsvExportInventoriesHistoryRequestDto,
  InventoryHistoryItemDto,
} from '../../dtos/inventory-history-dto';
import type { SearchInventoriesHistoryConditionFormType } from '../../form';
import { useInventoriesHistoryCsvExport, useInventoriesHistoryQuery } from '../../hooks';

const InventorySpecificTimeDataTableEl = (
  props: DataTableProps<InventoryHistoryItemDto, unknown>,
) => DataTable(props);

const formatWithUnit = (value?: number, unit = '') =>
  typeof value === 'number' ? `${value.toLocaleString()}${unit ? ` ${unit}` : ''}` : '-';

const formatCurrency = (value?: number) =>
  typeof value === 'number' ? CurrencyUtil.format(value) : '-';

const getInventoryColumns = (): ColumnDef<InventoryHistoryItemDto>[] => [
  {
    accessorKey: 'item',
    header: t('inventory.specific-time:table.header.item'),
    cell: ({ row }) => (
      <div className="flex items-center gap-3 min-w-[200px]">
        <ItemImageList item={row.original} />
      </div>
    ),
  },
  {
    accessorKey: 'itemNo',
    header: t('inventory.specific-time:table.header.itemNo'),
    cell: ({ row }) => {
      return (
        <>
          <div className="flex items-center gap-2 text-base">
            <Link
              className=" text-primary hover:underline"
              to={PageDef[PageEnum.ITEM_UPDATE].path}
              params={{ itemNo: row.original.itemNo }}
            >
              {StringUtil.truncateText(row.original.itemNo)}
            </Link>
          </div>
          <div className="flex text-gray-500 mt-1 text-base">
            <BarcodeIcon className="w-4 h-4 text-gray-500" />
            <span className="ml-1" title={row.original.gtinCode || ''}>
              {StringUtil.truncateText(row.original.gtinCode)}
            </span>
          </div>
        </>
      );
    },
  },
  {
    accessorKey: 'itemName',
    header: t('inventory.specific-time:table.header.itemName'),
    cell: ({ row }) => (
      <span className="text-base">{StringUtil.truncateText(row.original.itemName)}</span>
    ),
  },
  {
    accessorKey: 'qtyStock',
    header: t('inventory.specific-time:table.header.qtyStock'),
    cell: ({ row }) => (
      <div className="font-medium text-base">{formatWithUnit(row.original.qtyStock, ' units')}</div>
    ),
  },
  {
    accessorKey: 'unitCostPrice',
    header: t('inventory.specific-time:table.header.unitCostPrice'),
    cell: ({ row }) => (
      <div className="font-medium text-base">{formatCurrency(row.original.unitCostPrice ?? 0)}</div>
    ),
  },
  {
    accessorKey: 'amtStockTotal',
    header: t('inventory.specific-time:table.header.amtStockTotal'),
    cell: ({ row }) => (
      <div className="font-medium text-base">{formatCurrency(row.original.amtStockTotal ?? 0)}</div>
    ),
  },
  {
    accessorKey: 'siteName',
    header: t('inventory.specific-time:table.header.siteName'),
    cell: ({ row }) => <div className="text-base">{row.original.siteName ?? '-'}</div>,
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: '',
    cell: ({ row }) => (
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" className="p-1 hover:bg-gray-100 rounded-full">
            <ViewMoreVerticalIcon className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-1 w-24" side="left" align="end">
          <Link
            to={PageDef[PageEnum.ITEM_UPDATE].path}
            params={{ itemNo: row.original.itemNo }}
            className="block rounded py-1.5 px-2 text-sm hover:bg-gray-100"
          >
            {t('inventory.specific-time:table.actions.detail')}
          </Link>
        </PopoverContent>
      </Popover>
    ),
  },
];

type InventorySpecificTimeDataTableProps = {
  searchCondition: SearchInventoriesHistoryConditionFormType;
};

export const InventorySpecificTimeDataTable: React.FC<InventorySpecificTimeDataTableProps> = ({
  searchCondition,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();

  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [currentPage, searchCondition],
  );

  const { data, isLoading, isFetching } = useInventoriesHistoryQuery(apiSearchCondition);
  const { exportInventoriesHistory, isExporting } = useInventoriesHistoryCsvExport();

  const inventories = data?.inventoriesHistory ?? [];
  const totalCount = data?.totalCount ?? 0;
  const qtyStockTotal = data?.qtyStockTotal ?? 0;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleExport = useCallback(() => {
    if (!searchCondition.dateTarget) {
      toast.error(t('inventory.specific-time:table.toolbar.export.noDate'));
      return;
    }
    const dateError = DateUtil.validateDateTargetRange(searchCondition.dateTarget, 180);
    if (dateError === 'future') {
      toast.error(t('inventory.specific-time:searchForm.dateTarget.validation.future'));
      return;
    }
    if (dateError === 'tooOld') {
      toast.error(t('inventory.specific-time:searchForm.dateTarget.validation.tooOld'));
      return;
    }
    const { limit: _limit, offset: _offset, ...restCondition } = searchCondition;
    const params: InternalCsvExportInventoriesHistoryRequestDto = {
      ...restCondition,
    };
    exportInventoriesHistory(params, {
      onSuccess: () => {
        toast.success(t('inventory.specific-time:table.toolbar.export.success'));
      },
      onError: () => {
        toast.error(t('inventory.specific-time:table.toolbar.export.error'));
      },
    });
  }, [exportInventoriesHistory, searchCondition]);

  const columns = useMemo(() => getInventoryColumns(), []);

  if (isLoading || isFetching) {
    return <Loading />;
  }

  return (
    <InventorySpecificTimeDataTableEl
      data={inventories}
      columns={columns}
      pageSize={DEFAULT_LIMIT}
      isServerSide={true}
      totalCount={totalCount}
      currentPage={currentPage}
      onPageChange={handlePageChange}
      toolbarContent={
        <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
          <div className="text-base text-gray-600">
            {t('inventory.specific-time:table.toolbar.summary', {
              total: totalCount.toLocaleString(),
              quantity: qtyStockTotal.toLocaleString(),
            })}
          </div>
          <div className="flex items-center gap-2 max-md:w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isExporting || !searchCondition.dateTarget || inventories.length === 0}
              className="max-md:w-full"
            >
              <DownloadIcon className="mr-2 h-4 w-4" />
              {isExporting
                ? t('inventory.specific-time:table.toolbar.export.exporting')
                : t('inventory.specific-time:table.toolbar.export.export')}
            </Button>
          </div>
        </div>
      }
    />
  );
};
