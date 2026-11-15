import {
  BoxAddIcon,
  Button,
  Checkbox,
  CloseIcon,
  DataTable,
  type DataTableGroupingOptions,
  type DataTableProps,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import type { ColumnDef, RowSelectionState } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useMemo } from 'react';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { useIncludingListQuery } from '../../hooks';
import type {
  OrderIncludingCreateRow,
  OrderIncludingCreateSelection,
  SearchOrderIncludingFormType,
} from './types';

const OrderIncludingCreateDataTableEl = (
  props: DataTableProps<OrderIncludingCreateRow, unknown>,
) => <DataTable {...props} />;

const getOrderIncludingRowId = (row: OrderIncludingCreateRow) =>
  `${row.includingGroupNo}\x1f${row.custShopCode ?? ''}\x1f${row.orderNo ?? ''}`;

const getGroupSelection = (
  includings: OrderIncludingCreateRow[],
  includingGroupNo: number,
): OrderIncludingCreateSelection | null => {
  const groupRows = includings.filter((r) => r.includingGroupNo === includingGroupNo);
  const first = groupRows[0];
  if (!first) return null;
  const orderNos = groupRows
    .map((r) => r.orderNo)
    .filter((orderNo): orderNo is string => Boolean(orderNo));
  return {
    includingGroupNo,
    custShopCode: first.custShopCode ?? '',
    orderNos,
  };
};

const createColumns = (): ColumnDef<OrderIncludingCreateRow>[] => [
  {
    id: 'select',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label={t('order.including-create:table.selectAll')}
      />
    ),
    cell: () => null,
  },
  {
    accessorKey: 'orderNo',
    header: t('order.including-create:table.header.orderNo'),
    cell: ({ row }) => (
      <div className="space-y-1">
        <div className="text-base">{row.original.orderNo ?? '-'}</div>
      </div>
    ),
  },
  {
    accessorKey: 'orderName',
    header: t('order.including-create:table.header.orderName'),
    cell: ({ row }) => <div className="min-w-50 text-base">{row.original.orderName ?? '-'}</div>,
  },
  {
    accessorKey: 'shippingName',
    header: t('order.including-create:table.header.shippingName'),
    cell: ({ row }) => <div className="min-w-50 text-base">{row.original.shippingName ?? '-'}</div>,
  },
  {
    accessorKey: 'dateDesiredDelivery',
    header: t('order.including-create:table.header.dateDesiredDelivery'),
    cell: ({ row }) => <div className="text-base">{row.original.dateDesiredDelivery ?? '-'}</div>,
  },
  {
    accessorKey: 'deliveryTimeCode',
    header: t('order.including-create:table.header.deliveryTimeCode'),
    cell: ({ row }) => <div className="text-base">{row.original.deliveryTimeCode ?? '-'}</div>,
  },
  {
    accessorKey: 'transporterName',
    header: t('order.including-create:table.header.transporterName'),
    meta: {
      headerClassName: 'text-left',
      cellClassName: 'order-including-transporter-cell border-r border-gray-200',
    },
    cell: ({ row }) => (
      <div className="min-w-50 text-left text-base">{row.original.transporterName ?? '-'}</div>
    ),
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: '',
    cell: () => null,
    enableSorting: false,
  },
];

interface OrderIncludingCreateTableProps {
  searchCondition: SearchOrderIncludingFormType;
  onBundle: () => void;
  onExclude: () => void;
  onBundleGroup: (selection: OrderIncludingCreateSelection) => void;
  onExcludeGroup: (selection: OrderIncludingCreateSelection) => void;
  setSelectedOrderIncludings: React.Dispatch<React.SetStateAction<OrderIncludingCreateSelection[]>>;
  selectedOrderIncludings: OrderIncludingCreateSelection[];
  isSubmitting?: boolean;
}

interface IncludingGroupMeta {
  includingGroupNo: number;
  shippingName?: string | null;
  transporterName?: string | null;
  deliveryTimeCode?: string | null;
  dateDesiredDelivery?: string | null;
}

const OrderIncludingCreateDataTable: React.FC<OrderIncludingCreateTableProps> = ({
  searchCondition,
  onBundle,
  onExclude,
  onBundleGroup,
  onExcludeGroup,
  setSelectedOrderIncludings,
  selectedOrderIncludings,
  isSubmitting = false,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();

  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      offset: Math.max(0, (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT),
      limit: DEFAULT_LIMIT,
    }),
    [searchCondition, currentPage],
  );

  const { data, isLoading, isFetching } = useIncludingListQuery(apiSearchCondition);
  const includings = data?.includingList || [];
  const totalCount = data?.totalCount || 0;
  const rowById = useMemo(() => {
    return new Map(includings.map((row) => [getOrderIncludingRowId(row), row]));
  }, [includings]);

  const columns = useMemo(() => createColumns(), []);
  const rowGrouping: DataTableGroupingOptions<OrderIncludingCreateRow> = useMemo(
    () => ({
      groupBy: (row) => ({
        id: row.includingGroupNo.toString(),
        label: `${row.includingGroupNo}`,
      }),
      groupColumns: {
        leading: {
          id: 'select',
          className: 'align-middle',
          render: ({ group, selection, toggleGroupSelected }) => {
            const meta = group.meta as IncludingGroupMeta | undefined;
            return (
              <div className="flex flex-col items-center py-4 px-2">
                <Checkbox
                  checked={selection.allSelected}
                  indeterminate={!selection.allSelected && selection.someSelected}
                  onCheckedChange={(value) => toggleGroupSelected(!!value)}
                  aria-label={t('order.including-create:table.group.select', {
                    groupNo: meta?.includingGroupNo,
                  })}
                />
              </div>
            );
          },
        },
        trailing: {
          id: 'actions',
          className: 'align-middle',
          render: ({ group }) => {
            const includingGroupNo = Number(group.id);
            const selection = getGroupSelection(includings, includingGroupNo);
            if (!selection || selection.orderNos.length === 0) {
              return (
                <div className="flex flex-col items-center py-4 px-2">
                  <span className="text-gray-300" aria-hidden>
                    —
                  </span>
                </div>
              );
            }
            return (
              <div className="flex flex-col items-center py-4 px-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-1 hover:bg-gray-100 rounded-full"
                      aria-label={t('order.including-create:table.actions.menu')}
                      disabled={isSubmitting}
                    >
                      <ViewMoreVerticalIcon className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="p-1 w-auto min-w-[140px] rounded-lg shadow-md"
                    side="left"
                    align="end"
                  >
                    <div className="flex flex-col py-1">
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-2 py-2 text-green-600 hover:bg-green-50 hover:text-green-700"
                        onClick={() => onBundleGroup(selection)}
                        disabled={isSubmitting}
                      >
                        <BoxAddIcon className="h-4 w-4 flex-shrink-0" />
                        <span>{t('order.including-create:toolbar.filter.bundle')}</span>
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-2 py-2 text-gray-900 hover:bg-gray-100"
                        onClick={() => onExcludeGroup(selection)}
                        disabled={isSubmitting}
                      >
                        <CloseIcon className="h-4 w-4 flex-shrink-0" />
                        <span>{t('order.including-create:toolbar.filter.exclude')}</span>
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            );
          },
        },
      },
    }),
    [includings, onBundleGroup, onExcludeGroup, isSubmitting],
  );

  const handlePageChange = (page: number) => {
    if (page === currentPage) {
      return;
    }
    setCurrentPage(page);
    setSelectedOrderIncludings([]);
  };

  const handleRowSelectionChange = useCallback(
    (rowSelection: RowSelectionState) => {
      const selectedGroupNos = Object.entries(rowSelection).reduce((set, [rowId, isSelected]) => {
        if (!isSelected) {
          return set;
        }
        const row = rowById.get(rowId);
        if (row) {
          set.add(row.includingGroupNo);
        }
        return set;
      }, new Set<number>());

      const selectionsMap = new Map<number, OrderIncludingCreateSelection>();
      for (const row of includings) {
        if (!selectedGroupNos.has(row.includingGroupNo)) {
          continue;
        }
        if (!selectionsMap.has(row.includingGroupNo)) {
          selectionsMap.set(row.includingGroupNo, {
            includingGroupNo: row.includingGroupNo,
            custShopCode: row.custShopCode || '',
            orderNos: [],
          });
        }
        if (row.orderNo) {
          selectionsMap.get(row.includingGroupNo)?.orderNos.push(row.orderNo);
        }
      }

      setSelectedOrderIncludings(Array.from(selectionsMap.values()));
    },
    [includings, rowById, setSelectedOrderIncludings],
  );

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <div className="order-including-create-datatable">
          <OrderIncludingCreateDataTableEl
            data={includings}
            columns={columns}
            getRowId={getOrderIncludingRowId}
            pageSize={DEFAULT_LIMIT}
            isServerSide={true}
            totalCount={totalCount}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            onRowSelectionChange={handleRowSelectionChange}
            rowGrouping={rowGrouping}
            toolbarContent={
              <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4">
                {selectedOrderIncludings.length > 0 ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onBundle}
                        className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-600"
                        disabled={isSubmitting}
                      >
                        <BoxAddIcon className="mr-2 h-4 w-4" />
                        {t('order.including-create:toolbar.filter.bundle')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onExclude}
                        className="text-gray-600 border-gray-300 hover:bg-gray-50 hover:text-gray-600"
                        disabled={isSubmitting}
                      >
                        <BoxAddIcon className="mr-2 h-4 w-4" />
                        {t('order.including-create:toolbar.filter.exclude')}
                      </Button>
                    </div>
                    <div className="text-base text-gray-600 whitespace-nowrap">
                      {t('order.including-create:toolbar.selected', {
                        count: selectedOrderIncludings.length,
                      })}
                    </div>
                  </>
                ) : (
                  <div className="text-base text-gray-600">
                    {t('order.including-create:toolbar.total', { total: totalCount })}
                  </div>
                )}
              </div>
            }
          />
        </div>
      )}
    </>
  );
};

export default OrderIncludingCreateDataTable;
