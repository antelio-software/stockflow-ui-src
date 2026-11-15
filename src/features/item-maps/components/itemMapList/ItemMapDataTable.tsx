import {
  AddIcon,
  Badge,
  BoxCheckIcon,
  BoxDeleteIcon,
  Button,
  CheckIcon,
  Checkbox,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  HandOverBoxIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';

import type React from 'react';
import { useCallback, useMemo, useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import Loading from '../../../../shared/layout/components/Loading';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import { DateUtil } from '../../../../utils/dateUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import type {
  InternalGetItemMapDetailDto,
  InternalGetItemMapRequestDto,
  InternalGetItemMapResponseDto,
} from '../../dtos/item-map-dto';
import type { SearchItemMapConditionFormType } from '../../form';
import { useItemMapsQuery } from '../../hooks';

const ItemMapDataTableEl = (
  props: DataTableProps<InternalGetItemMapResponseDto['itemMaps'][0], unknown>,
) => DataTable(props);

type ItemMapRow = InternalGetItemMapResponseDto['itemMaps'][0];

const getItemMapRowId = (row: ItemMapRow) =>
  `${row.ecSiteCode}\x1f${row.custShopCode}\x1f${row.itemNo}`;

const ACTION_COL_WIDTH = 56;

const createItemMapColumns = (
  onClickDetailButton: (itemNo: string) => void,
  onClickUpdateSingleButton: (
    itemNo: string,
    custShopCode: string,
    ecItemNo: string,
    syncStockFlag: boolean,
    ecItemSKUNo?: string,
    ecColorCode?: string,
    ecSizeCode?: string,
  ) => void,
  onClickDeleteButton: (entry: InternalGetItemMapDetailDto) => void,
): ColumnDef<ItemMapRow>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => (
      <div className="flex h-full items-center justify-start gap-2 pl-2">
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label={t('item.map-list:table.selectAll')}
        />
        <span
          aria-hidden
          className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex h-full items-center justify-start gap-2 pl-2">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={t('item.map-list:table.selectRow')}
        />
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={t('item.map-list:table.statusBadge.hoverMessage')}
            >
              <Badge className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-normal text-gray-700">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${row.original.syncStockFlag ? 'bg-green-400' : 'bg-gray-400'}`}
                />
                <span>
                  {row.original.syncStockFlag
                    ? t('item.map-list:table.statusBadge.synced')
                    : t('item.map-list:table.statusBadge.unsynced')}
                </span>
              </Badge>
            </button>
          </PopoverTrigger>
          <PopoverContent className="p-3 w-48">
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="block w-full p-2 hover:bg-gray-100 rounded text-sm"
                onClick={() => {
                  onClickUpdateSingleButton(
                    row.original.itemNo,
                    row.original.custShopCode,
                    row.original.ecItemNo,
                    true,
                    row.original.ecItemSKUNo,
                    row.original.ecColorCode,
                    row.original.ecSizeCode,
                  );
                }}
              >
                <div className="flex w-full items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span>{t('item.map-list:table.toolbar.syncStock.button')}</span>
                  <div className="ml-auto flex h-4 w-4 items-center justify-center">
                    {row.original.syncStockFlag ? <CheckIcon className="text-gray-900" /> : null}
                  </div>
                </div>
              </Button>

              <Button
                variant="ghost"
                className="block w-full p-2 hover:bg-gray-100 rounded text-sm"
                onClick={() => {
                  onClickUpdateSingleButton(
                    row.original.itemNo,
                    row.original.custShopCode,
                    row.original.ecItemNo,
                    false,
                    row.original.ecItemSKUNo,
                    row.original.ecColorCode,
                    row.original.ecSizeCode,
                  );
                }}
              >
                <div className="flex w-full items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-gray-400" />
                  <span>{t('item.map-list:table.toolbar.unSyncStock.button')}</span>
                  <div className="ml-auto flex h-4 w-4 items-center justify-center">
                    {row.original.syncStockFlag ? null : <CheckIcon className="text-gray-900" />}
                  </div>
                </div>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
  },
  {
    accessorKey: 'custShopName',
    header: t('item.map-list:table.header.custShopName'),
    cell: ({ row }) => (
      <div
        className="min-w-0 overflow-hidden space-y-1 text-base"
        title={row.original.custShopName || ''}
      >
        <div className="font-medium truncate">{row.original.custShopName || '-'}</div>
        <div className="flex items-center gap-2">{getECMallBadge(row.original.ecSiteCode)}</div>
      </div>
    ),
  },
  {
    accessorKey: 'salesPageURL',
    header: t('item.map-list:table.header.salesPageURL'),
    cell: ({ row }) => (
      <div className="flex items-center gap-3 min-w-40">
        <ItemImageList item={row.original} />
      </div>
    ),
  },
  {
    accessorKey: 'ecItemNo',
    header: t('item.map-list:table.header.ecItemNo'),
    cell: ({ row }) => (
      <div className="min-w-0 overflow-hidden truncate text-base" title={row.original.ecItemNo}>
        {row.original.ecItemNo}
      </div>
    ),
  },
  {
    accessorKey: 'itemNo',
    header: t('item.map-list:table.header.itemNo'),
    cell: ({ row }) => (
      <div className="min-w-0 overflow-hidden truncate text-base" title={row.original.itemNo}>
        {row.original.itemNo}
      </div>
    ),
  },
  {
    accessorKey: 'itemName',
    header: t('item.map-list:table.header.itemName'),
    cell: ({ row }) => (
      <div
        className="min-w-0 max-w-80 overflow-hidden text-base"
        title={row.original.itemName || ''}
      >
        <div className="truncate">{row.original.itemName || '-'}</div>
      </div>
    ),
  },
  {
    accessorKey: 'ecItemSKUNo',
    header: t('item.map-list:table.header.ecItemSKUNo'),
    cell: ({ row }) => (
      <div
        className="min-w-0 overflow-hidden truncate text-base"
        title={row.original.ecItemSKUNo || ''}
      >
        {row.original.ecItemSKUNo || '-'}
      </div>
    ),
  },
  {
    accessorKey: 'insertDateTime',
    header: t('item.map-list:table.header.insertDateTime'),
    cell: ({ row }) => {
      if (!row.original.insertDateTime) return <span className="text-base">-</span>;
      const date = new Date(row.original.insertDateTime);
      return <span className="text-base">{DateUtil.formatDateTime('en-US', date)}</span>;
    },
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
          <PopoverContent className="p-1 w-32">
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="block w-full py-1.5 hover:bg-gray-100 rounded"
                onClick={() => onClickDetailButton(row.original.itemNo)}
              >
                <div className="flex gap-2 items-center">
                  <HandOverBoxIcon />
                  <span className="ml-2">{t('item.map-list:table.action.detail')}</span>
                </div>
              </Button>
            </div>
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="block w-full py-1.5 hover:bg-red-50 hover:text-red-600 text-red-600 rounded"
                onClick={() => onClickDeleteButton(row.original)}
              >
                <div className="flex gap-2 items-center">
                  <DeleteIcon />
                  <span className="ml-2">{t('item.map-list:table.action.delete')}</span>
                </div>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
  },
];

type ItemMapDataTableProps = {
  searchCondition: SearchItemMapConditionFormType;
  setSelectedItemNos: (itemNos: string[]) => void;
  selectedItemNos: string[];
  onClickUpdateSingleButton: (
    itemNo: string,
    custShopCode: string,
    ecItemNo: string,
    syncStockFlag: boolean,
    ecItemSKUNo?: string,
    ecColorCode?: string,
    ecSizeCode?: string,
  ) => void;
  onClickDetailButton: (itemNo: string) => void;
  onClickDeleteButton: (entry: InternalGetItemMapDetailDto) => void;
  onBulkSyncStock: (entries: InternalGetItemMapDetailDto[], syncStockFlag: boolean) => void;
  onBulkDelete: (entries: InternalGetItemMapDetailDto[]) => void;
};

const ItemMapDataTable: React.FC<ItemMapDataTableProps> = ({
  searchCondition,
  setSelectedItemNos,
  selectedItemNos,
  onClickUpdateSingleButton,
  onClickDetailButton,
  onClickDeleteButton,
  onBulkSyncStock,
  onBulkDelete,
}) => {
  const [selectedRowIndices, setSelectedRowIndices] = useState<string[]>([]);
  const navigate = useNavigate();
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const pageSize = searchCondition.limit ?? DEFAULT_LIMIT;
  const currentOffset = searchCondition.offset ?? 0;
  const currentPage = Math.floor(currentOffset / pageSize) + DEFAULT_PAGE;

  const apiParams: InternalGetItemMapRequestDto = {
    ...searchCondition,
    offset: currentOffset,
    limit: pageSize,
  };

  const { data, isLoading, isFetching } = useItemMapsQuery(apiParams);

  const itemMaps = data?.itemMaps || [];
  const totalCount = data?.totalCount || 0;
  const itemMapsByRowId = useMemo(
    () => new Map(itemMaps.map((row) => [getItemMapRowId(row), row])),
    [itemMaps],
  );
  const itemMapColumns = useMemo(
    () => createItemMapColumns(onClickDetailButton, onClickUpdateSingleButton, onClickDeleteButton),
    [onClickDetailButton, onClickUpdateSingleButton, onClickDeleteButton],
  );

  const handlePageChange = (page: number) => {
    if (page === currentPage) return;
    const { limit: _limit, offset: _offset, ...filters } = searchCondition;
    const nextCondition: SearchItemMapConditionFormType = {
      ...filters,
      limit: pageSize,
      offset: (page - DEFAULT_PAGE) * pageSize,
    };
    navigate({
      to: currentPath,
      search: () => SearchUtil.buildSearchParams(nextCondition),
    });
  };

  const handleRowSelectionChange = useCallback(
    (selectedRows: Record<string, boolean>) => {
      const keys = Object.keys(selectedRows).filter((key) => selectedRows[key]);
      setSelectedRowIndices(keys);
      setSelectedItemNos(
        keys
          .map((rowId) => itemMapsByRowId.get(rowId))
          .filter((row): row is ItemMapRow => row !== undefined)
          .map((row) => row.itemNo),
      );
    },
    [itemMapsByRowId, setSelectedItemNos],
  );

  const handleBulkSyncStock = useCallback(
    (syncStockFlag: boolean) => {
      const entries = selectedRowIndices
        .map((rowId) => itemMapsByRowId.get(rowId))
        .filter((row): row is ItemMapRow => row !== undefined);
      if (entries.length > 0) {
        onBulkSyncStock(entries, syncStockFlag);
      }
    },
    [itemMapsByRowId, onBulkSyncStock, selectedRowIndices],
  );

  const handleBulkDelete = useCallback(() => {
    const entries = selectedRowIndices
      .map((rowId) => itemMapsByRowId.get(rowId))
      .filter((row): row is ItemMapRow => row !== undefined);
    if (entries.length > 0) {
      onBulkDelete(entries);
    }
  }, [itemMapsByRowId, onBulkDelete, selectedRowIndices]);

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <div className="item-map-list-table">
          <style>{`
            .item-map-list-table table th:last-child,
            .item-map-list-table table td:last-child {
              width: ${ACTION_COL_WIDTH}px;
              min-width: ${ACTION_COL_WIDTH}px;
              max-width: ${ACTION_COL_WIDTH}px;
            }
          `}</style>
          <ItemMapDataTableEl
            data={itemMaps}
            columns={itemMapColumns}
            getRowId={getItemMapRowId}
            pageSize={pageSize}
            isServerSide={true}
            totalCount={totalCount}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            toolbarContent={
              <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  {selectedItemNos.length > 0 ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleBulkDelete}
                        className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600"
                      >
                        <DeleteIcon className="mr-1 h-4 w-4" />
                        {t('item.map-list:table.toolbar.bulkDelete.button', {
                          defaultValue: 'Bulk Delete',
                        })}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleBulkSyncStock(true)}
                        className="text-green-500 border-green-300 hover:bg-green-50 hover:text-green-600"
                      >
                        <BoxCheckIcon className="mr-1 h-4 w-4" />
                        {t('item.map-list:table.toolbar.syncStock.button')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleBulkSyncStock(false)}
                        className="text-gray-500 border-gray-300 hover:bg-gray-50 hover:text-gray-600"
                      >
                        <BoxDeleteIcon className="mr-1 h-4 w-4" />
                        {t('item.map-list:table.toolbar.unSyncStock.button')}
                      </Button>
                      <div className="text-base text-gray-600">
                        {t('item.map-list:table.toolbar.selected', {
                          selected: selectedItemNos.length,
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="text-base text-gray-600">
                      {t('item.map-list:table.toolbar.totalCount', { total: totalCount })}
                    </div>
                  )}
                </div>
                <Button size="sm" asChild className="max-md:w-full">
                  <Link to={PageDef[PageEnum.ITEM_MAP_CREATE].path} preload={false}>
                    <AddIcon className="mr-2 h-4 w-4" />
                    {t('item.map-list:table.toolbar.create')}
                  </Link>
                </Button>
              </div>
            }
            onRowSelectionChange={handleRowSelectionChange}
          />
        </div>
      )}
    </>
  );
};

export default ItemMapDataTable;
