import {
  BarcodeIcon,
  Button,
  CheckIcon,
  DataTable,
  type DataTableProps,
  DownloadIcon,
  HandOverBoxIcon,
  NavigateDownwardIcon,
  NavigateNextIcon,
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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UI_COUNT_LIMIT } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { InventoryStateBadge } from '../../../../shared/parts/InventoryStateBadge';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import { StringUtil } from '../../../../utils/stringUtil';
import type { ExportSettingDto } from '../../../settings/export/dtos/dto';
import { useExportSettings } from '../../../settings/export/hooks';
import type {
  InternalCsvExportInventoriesRequestDto,
  InventoryItemDto,
} from '../../dtos/inventory-dto';
import type { SearchInventoriesConditionFormType } from '../../form';
import { useInventoriesQuery, useInventoryCsvExport } from '../../hooks';

const InventoryDataTableEl = (props: DataTableProps<InventoryItemDto, unknown>) => DataTable(props);

const formatNumber = (value?: number) =>
  typeof value === 'number' ? `${value.toLocaleString()}${t('inventory.list:table.unit')}` : '-';

const calcFreeStockRatio = (qtyStockFree?: number, qtyStock?: number): number => {
  if (typeof qtyStockFree !== 'number' || typeof qtyStock !== 'number' || qtyStock <= 0) {
    return 0;
  }
  const ratio = (qtyStockFree / qtyStock) * 100;
  return Math.min(100, Math.max(0, ratio));
};

const getInventoryColumns = (): ColumnDef<InventoryItemDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: () => (
      <div className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100" />
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <InventoryStateBadge
          qtyStockFree={row.original.qtyStockFree}
          qtyWaitAllocate={row.original.qtyWaitAllocate}
        />
      </div>
    ),
  },
  {
    accessorKey: 'item',
    header: t('item.list:table.header.item'),
    cell: ({ row }) => (
      <div className="flex items-center gap-3 min-w-40">
        <ItemImageList item={row.original} />
      </div>
    ),
  },
  {
    accessorKey: 'itemNo',
    header: t('inventory.list:table.header.itemNo'),
    cell: ({ row }) => {
      return (
        <div className="text-base">
          <div className="flex items-center gap-2">
            <Link
              className="text-primary hover:underline"
              to={PageDef[PageEnum.ITEM_UPDATE].path}
              params={{ itemNo: row.original.itemNo }}
            >
              {StringUtil.truncateText(row.original.itemNo)}
            </Link>
          </div>
          <div className="flex items-center gap-2 text-gray-500 mt-1">
            <BarcodeIcon className="w-4 h-4" />
            <span title={row.original.gtinCode || ''}>
              {StringUtil.truncateText(row.original.gtinCode)}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'itemName',
    header: t('inventory.list:table.header.itemName'),
    cell: ({ row }) => (
      <span className="text-base block min-w-[320px]">
        {StringUtil.truncateText(row.original.itemName)}
      </span>
    ),
  },
  {
    accessorKey: 'qtyStock',
    header: t('inventory.list:table.header.qtyStock'),
    cell: ({ row }) => (
      <div className="font-medium text-base">{formatNumber(row.original.qtyStock)}</div>
    ),
  },
  {
    accessorKey: 'qtyArrival',
    header: t('inventory.list:table.header.qtyArrival'),
    cell: ({ row }) => <div className="text-base">{formatNumber(row.original.qtyArrival)}</div>,
  },
  {
    accessorKey: 'qtyWaitAllocate',
    header: t('inventory.list:table.header.qtyWaitAllocate'),
    cell: ({ row }) => (
      <div className="text-base">{formatNumber(row.original.qtyWaitAllocate)}</div>
    ),
  },
  {
    accessorKey: 'qtyAllocated',
    header: t('inventory.list:table.header.qtyAllocated'),
    cell: ({ row }) => <div className="text-base">{formatNumber(row.original.qtyAllocated)}</div>,
  },
  {
    accessorKey: 'qtyStockFree',
    header: t('inventory.list:table.header.qtyStockFree'),
    cell: ({ row }) => {
      const ratio = calcFreeStockRatio(row.original.qtyStockFree, row.original.qtyStock);
      return (
        <div className="min-w-24 text-base">
          <div>{formatNumber(row.original.qtyStockFree)}</div>
          <div className="mt-1 h-1.5 w-full rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-green-500 transition-all duration-200"
              style={{ width: `${ratio}%` }}
            />
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'dateShippingDeadline',
    header: t('inventory.list:table.header.dateShippingDeadline'),
    cell: ({ row }) => {
      const date = row.original.dateShippingDeadline;
      return <div className="min-w-24 text-base">{date ?? '-'}</div>;
    },
  },
  {
    accessorKey: 'siteName',
    header: t('inventory.list:table.header.siteName'),
    cell: ({ row }) => <div className="min-w-24 text-base">{row.original.siteName ?? '-'}</div>,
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
        <PopoverContent className="p-1 w-28">
          <Link
            className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-100"
            to={PageDef[PageEnum.ITEM_UPDATE].path}
            params={{ itemNo: row.original.itemNo }}
          >
            <HandOverBoxIcon className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{t('inventory.list:table.action.detail')}</span>
          </Link>
        </PopoverContent>
      </Popover>
    ),
  },
];

type InventoryDataTableProps = {
  searchCondition: SearchInventoriesConditionFormType;
};

const DEFAULT_EXPORT_FORMAT_ID = '1';

const SEARCH_FILTER_KEYS: (keyof SearchInventoriesConditionFormType)[] = [
  'itemNo',
  'gtinCode',
  'itemName',
  'itemTypeCode',
  'dateShippingDeadlineFrom',
  'dateShippingDeadlineTo',
  'siteCode',
  'showArrivalFlag',
  'showQtyWaitAllocate',
  'showQtyZeroFlag',
];

const getFilterPart = (condition: SearchInventoriesConditionFormType): string =>
  JSON.stringify(
    Object.fromEntries(
      SEARCH_FILTER_KEYS.map((key) => [key, condition[key] ?? undefined]).filter(
        ([, value]) => value !== undefined && value !== null && value !== '',
      ),
    ),
  );

export const InventoryDataTable: React.FC<InventoryDataTableProps> = ({ searchCondition }) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const previousFilterRef = useRef<string>(getFilterPart(searchCondition));
  const { data: exportSettingsData, isFetched: isExportSettingsFetched } = useExportSettings();

  useEffect(() => {
    const filterPart = getFilterPart(searchCondition);
    if (previousFilterRef.current !== filterPart) {
      previousFilterRef.current = filterPart;
      setCurrentPage(DEFAULT_PAGE);
    }
  }, [searchCondition, setCurrentPage]);

  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [currentPage, searchCondition],
  );

  const { data, isLoading, isFetching } = useInventoriesQuery(apiSearchCondition);
  const { exportInventories, isExporting } = useInventoryCsvExport();

  const inventories = data?.inventories ?? [];
  const totalCount = data?.totalCount ?? 0;
  const qtyStockTotal = data?.qtyStockTotal ?? 0;

  const inventoryExportFormats = useMemo(() => {
    const fixedDefaultFormat: ExportSettingDto = {
      exportFormatID: DEFAULT_EXPORT_FORMAT_ID,
      exportFormatType: 'Inventory',
      exportFormatName: t('inventory.list:table.toolbar.export.defaultFormat'),
      characterEncoding: 'utf-8',
      csvSeparateType: 'c',
    };

    const customFormats =
      exportSettingsData?.exportSettings.filter(
        (setting) => setting.exportFormatType === 'Inventory',
      ) ?? [];

    return [fixedDefaultFormat, ...customFormats];
  }, [exportSettingsData]);
  const [selectedExportFormatId, setSelectedExportFormatId] = useState<string | null>(null);
  const selectedExportFormat = useMemo(
    () =>
      inventoryExportFormats.find((setting) => setting.exportFormatID === selectedExportFormatId) ??
      null,
    [inventoryExportFormats, selectedExportFormatId],
  );

  useEffect(() => {
    if (inventoryExportFormats.length === 0) {
      if (selectedExportFormatId !== null) {
        setSelectedExportFormatId(null);
      }
      return;
    }
    if (
      !inventoryExportFormats.some((setting) => setting.exportFormatID === selectedExportFormatId)
    ) {
      setSelectedExportFormatId(inventoryExportFormats[0].exportFormatID);
    }
  }, [inventoryExportFormats, selectedExportFormatId]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSelectExportFormat = (setting: ExportSettingDto) => {
    if (isExporting) {
      return;
    }
    setSelectedExportFormatId(setting.exportFormatID);
  };

  const handleExport = useCallback(() => {
    if (!selectedExportFormatId) {
      toast.error(t('inventory.list:table.toolbar.export.noFormat'));
      return;
    }
    const { limit: _limit, offset: _offset, ...restCondition } = searchCondition;
    const params: InternalCsvExportInventoriesRequestDto = {
      ...restCondition,
      exportFormatId: selectedExportFormatId,
    };
    exportInventories(params, {
      encodingHint: selectedExportFormat?.characterEncoding,
      formatName: selectedExportFormat?.exportFormatName,
      onSuccess: () => {
        toast.success(t('inventory.list:table.toolbar.export.success'));
      },
      onError: () => {
        toast.error(t('inventory.list:table.toolbar.export.error'));
      },
    });
  }, [
    exportInventories,
    searchCondition,
    selectedExportFormat?.characterEncoding,
    selectedExportFormat?.exportFormatName,
    selectedExportFormatId,
  ]);

  const columns = useMemo(() => getInventoryColumns(), []);

  if (isLoading || isFetching) {
    return <Loading />;
  }

  const isExportDisabled = isExporting || !selectedExportFormatId || inventories.length === 0;
  const exportDropdownMenu = (
    <div className="w-64">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="text-sm font-medium text-gray-900">
          {t('inventory.list:table.toolbar.export.menuTitle')}
        </div>
        <NavigateNextIcon className="h-4 w-4 text-gray-500" />
      </div>
      <div className="px-4 pt-3 pb-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
        {t('inventory.list:table.toolbar.export.formatLabel')}
      </div>
      {inventoryExportFormats.length > 0 ? (
        <div className="py-1">
          {inventoryExportFormats.map((setting) => {
            const isSelected = setting.exportFormatID === selectedExportFormatId;
            return (
              <button
                key={setting.exportFormatID}
                type="button"
                className={`flex w-full items-center justify-between px-4 py-2 text-sm text-gray-900 hover:bg-gray-100 ${
                  isSelected ? 'font-medium text-primary' : ''
                } ${isExportDisabled ? 'cursor-not-allowed opacity-60' : ''}`}
                onClick={() => handleSelectExportFormat(setting)}
                disabled={isExportDisabled}
              >
                <span className="truncate">{setting.exportFormatName}</span>
                {isSelected && <CheckIcon className="h-4 w-4" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="px-4 pb-4 text-sm text-gray-500">
          {t('inventory.list:table.toolbar.export.empty')}
        </div>
      )}
    </div>
  );

  return (
    <InventoryDataTableEl
      data={inventories}
      columns={columns}
      pageSize={DEFAULT_LIMIT}
      isServerSide={true}
      totalCount={totalCount}
      currentPage={currentPage}
      onPageChange={handlePageChange}
      toolbarContent={
        <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-base text-gray-600">
            {t('inventory.list:table.toolbar.summary', {
              total: totalCount.toLocaleString(),
              quantity: qtyStockTotal.toLocaleString(),
            })}
            {totalCount >= UI_COUNT_LIMIT && (
              <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
            )}
          </div>
          <div className="flex items-center gap-2 max-md:w-full">
            {isExportSettingsFetched && (
              <>
                <div className="hidden md:flex">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={isExportDisabled}
                    dropdownMenu={exportDropdownMenu}
                  >
                    <DownloadIcon className="mr-2 h-4 w-4" />
                    {isExporting
                      ? t('inventory.list:table.toolbar.export.exporting')
                      : t('inventory.list:table.toolbar.export.export')}
                  </Button>
                </div>
                <div className="flex w-full md:hidden">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={isExportDisabled}
                    className="flex-1 rounded-r-none"
                  >
                    <DownloadIcon className="mr-2 h-4 w-4" />
                    {isExporting
                      ? t('inventory.list:table.toolbar.export.exporting')
                      : t('inventory.list:table.toolbar.export.export')}
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isExportDisabled}
                        className="rounded-l-none border-l border-l-black/10 px-2"
                        aria-label={t('inventory.list:table.toolbar.export.menuTitle')}
                      >
                        <NavigateDownwardIcon className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-auto p-0">
                      {exportDropdownMenu}
                    </PopoverContent>
                  </Popover>
                </div>
              </>
            )}
          </div>
        </div>
      }
    />
  );
};
