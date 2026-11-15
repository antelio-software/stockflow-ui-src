import {
  AddIcon,
  BarcodeIcon,
  Button,
  Checkbox,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  DownloadIcon,
  EditIcon,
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
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { UI_COUNT_LIMIT } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import type { ItemDto } from '../../dtos/item-dto';
import type { SearchItemsConditionFormType } from '../../form';
import { useItemCsvExport, useItemsQuery } from '../../hooks';

const ItemDataTableEl = (props: DataTableProps<ItemDto, unknown>) => DataTable(props);

const createItemColumns = (onDeleteItem: (itemNo: string) => void): ColumnDef<ItemDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label={t('item.list:table.selectAll')}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label={t('item.list:table.selectRow')}
      />
    ),
  },
  {
    accessorKey: 'salesPageURL',
    header: t('item.list:table.header.item'),
    cell: ({ row }) => (
      <div className="min-w-40">
        <ItemImageList item={row.original} />
      </div>
    ),
  },
  {
    accessorKey: 'itemNo',
    header: t('item.list:table.header.itemNo'),
    cell: ({ row }) => (
      <>
        <div className="text-base">
          <Link
            className="text-primary hover:underline"
            to={PageDef[PageEnum.ITEM_UPDATE].path}
            params={{ itemNo: row.original.itemNo }}
          >
            {StringUtil.truncateText(row.original.itemNo)}
          </Link>
        </div>
        <div className="flex gap-1.5 items-center text-gray-500 mt-1 text-base">
          <BarcodeIcon className="w-4 h-4" />
          <span title={row.original.gtinCode}>
            {StringUtil.truncateText(row.original.gtinCode)}
          </span>
        </div>
      </>
    ),
  },
  {
    accessorKey: 'itemName',
    header: t('item.list:table.header.itemName'),
    cell: ({ row }) => (
      <div title={row.original.itemName} className="text-base">
        {StringUtil.truncateText(row.original.itemName)}
      </div>
    ),
  },
  {
    accessorKey: 'unitRetailPrice',
    header: t('item.list:table.header.unitRetailPrice'),
    cell: ({ row }) => (
      <div className="text-base">
        <div>
          {CurrencyUtil.format(row.original.unitRetailPrice)}
          <span className="mx-2">/</span>
          <span>{CurrencyUtil.format(row.original.unitCostPrice)}</span>
        </div>
      </div>
    ),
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
        <PopoverContent className="p-1 w-24">
          <div className="space-y-1">
            <Button variant="ghost" asChild className="py-1.5 hover:bg-gray-100 rounded">
              <Link
                to={PageDef[PageEnum.ITEM_UPDATE].path}
                params={{ itemNo: row.original.itemNo }}
                preload={false}
              >
                <EditIcon />
                <span className="ml-2">{t('item.list:table.action.update')}</span>
              </Link>
            </Button>
          </div>
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
              onClick={() => onDeleteItem(row.original.itemNo)}
            >
              <DeleteIcon />
              <span className="ml-2">{t('item.list:table.action.delete')}</span>
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
  },
];

type ItemDataTableProps = {
  searchCondition: SearchItemsConditionFormType;
  setSelectedItemNos: (itemNos: string[]) => void;
  onBulkDelete: () => void;
  selectedItemNos: string[];
  onDeleteItem: (itemNo: string) => void;
};

/** Filter keys used for search; changes to these should reset pagination to page 1. */
const SEARCH_FILTER_KEYS: (keyof SearchItemsConditionFormType)[] = [
  'itemNo',
  'gtinCode',
  'itemName',
  'itemTypeCode',
  'setItemFlag',
];

const getFilterPart = (condition: SearchItemsConditionFormType): string =>
  JSON.stringify(
    Object.fromEntries(
      SEARCH_FILTER_KEYS.map((k) => [k, condition[k] ?? undefined]).filter(
        ([, v]) => v !== undefined && v !== null && v !== '',
      ),
    ),
  );

const ItemDataTable: React.FC<ItemDataTableProps> = ({
  searchCondition,
  setSelectedItemNos,
  onBulkDelete,
  selectedItemNos,
  onDeleteItem,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const previousFilterRef = useRef<string>(getFilterPart(searchCondition));

  // When search/filter condition changes (e.g. user ran a new search from page 2+), show first page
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
    [searchCondition, currentPage],
  );

  const { data, isLoading, isFetching } = useItemsQuery(apiSearchCondition);
  const { exportItems, isExporting } = useItemCsvExport();

  const items = data?.items || [];
  const totalCount = data?.totalCount || 0;
  const itemColumns = useMemo(() => createItemColumns(onDeleteItem), [onDeleteItem]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleClickExport = () => {
    const exportParams = {
      itemNo: searchCondition.itemNo,
      gtinCode: searchCondition.gtinCode,
      itemName: searchCondition.itemName,
      itemTypeCode: searchCondition.itemTypeCode,
      setItemFlag: searchCondition.setItemFlag,
    };
    exportItems(exportParams, {
      onSuccess: () => {
        toast.success(t('item.list:table.toolbar.export.success'));
      },
      onError: () => {
        toast.error(t('item.list:table.toolbar.export.error'));
      },
    });
  };

  const handleRowSelectionChange = useCallback(
    (selectedRows: Record<string, boolean>) => {
      const keys = Object.keys(selectedRows).filter((key) => selectedRows[key]);
      setSelectedItemNos(keys);
    },
    [setSelectedItemNos],
  );

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <ItemDataTableEl
          data={items}
          columns={itemColumns}
          getRowId={(row: ItemDto) => row.itemNo}
          pageSize={DEFAULT_LIMIT}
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
                      onClick={onBulkDelete}
                      className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <DeleteIcon className="mr-2 h-4 w-4" />
                      {t('item.list:table.toolbar.bulkDelete.button')}
                    </Button>
                    <div className="text-base text-gray-600">
                      {t('item.list:table.toolbar.selected', { selected: selectedItemNos.length })}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-base text-gray-600">
                    {t('item.list:table.toolbar.totalCount', { total: totalCount })}
                    {totalCount >= UI_COUNT_LIMIT && (
                      <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 max-md:w-full">
                <Button size="sm" asChild className="max-md:flex-1 max-md:min-w-0">
                  <Link to={PageDef[PageEnum.ITEM_CREATE].path} preload={false}>
                    <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">{t('item.list:table.toolbar.create')}</span>
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClickExport}
                  disabled={isExporting}
                  className="max-md:flex-1 max-md:min-w-0"
                >
                  <DownloadIcon className="mr-2 h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {isExporting
                      ? t('item.list:table.toolbar.export.exporting')
                      : t('item.list:table.toolbar.export.export')}
                  </span>
                </Button>
              </div>
            </div>
          }
          onRowSelectionChange={handleRowSelectionChange}
        />
      )}
    </>
  );
};

export default ItemDataTable;
