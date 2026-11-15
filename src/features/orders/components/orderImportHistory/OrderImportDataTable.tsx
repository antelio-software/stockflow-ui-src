import {
  Badge,
  Button,
  ClipboardListIcon,
  DataTable,
  type DataTableProps,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import Loading from '../../../../shared/layout/components/Loading';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';

export type OrderImportStatus = 'success' | 'failure' | 'processing';

export interface OrderImportHistoryRow {
  batchNo: string;
  status: OrderImportStatus;
  custShopName: string;
  custShopCode?: string;
  ecSiteCode?: string;
  ecSiteName?: string;
  importFormatName: string;
  importFileName: string;
  importDateTime: string;
  orderCount: number;
  csvRecordCount: number;
}

type OrderImportDataTableProps = {
  rows: OrderImportHistoryRow[];
  totalCount?: number;
  pageSize?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
};

const STATUS_COLOR_CLASS: Record<OrderImportStatus, string> = {
  success: 'bg-emerald-500',
  failure: 'bg-red-500',
  processing: 'bg-yellow-400',
};

const toStatusLabel = (status: OrderImportStatus): string => {
  switch (status) {
    case 'success':
      return t('order.import-history:table.statusLabel.success');
    case 'failure':
      return t('order.import-history:table.statusLabel.failure');
    case 'processing':
      return t('order.import-history:table.statusLabel.processing');
    default:
      return status;
  }
};

const OrderImportDataTableEl = <TData, TValue>(props: DataTableProps<TData, TValue>) => (
  <DataTable {...props} />
);

const createColumns = (): ColumnDef<OrderImportHistoryRow>[] => [
  {
    accessorKey: 'status',
    meta: {
      sticky: 'left',
    },
    header: () => (
      <div className="flex items-center justify-start">
        <span
          aria-hidden
          className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center">
        <Badge className="flex items-center gap-1.5 px-2 rounded-full whitespace-nowrap">
          <span
            className={`h-2.5 w-2.5 rounded-full ${STATUS_COLOR_CLASS[row.original.status] ?? 'bg-gray-300'}`}
          />
          <span>{toStatusLabel(row.original.status)}</span>
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: 'batchNo',
    header: t('order.import-history:table.batchNo'),
    cell: ({ row }) => <div className="font-medium text-base">{row.original.batchNo}</div>,
  },
  {
    accessorKey: 'custShopName',
    header: t('order.import-history:table.shop'),
    cell: ({ row }) => (
      <div className="w-80 text-base">
        <div className="font-medium">{row.original.custShopName || '-'}</div>
        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
          {row.original.ecSiteCode && getECMallBadge(row.original.ecSiteCode)}
          <span>{row.original.ecSiteName}</span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'importFormatName',
    header: t('order.import-history:table.format'),
    cell: ({ row }) => (
      <div className="text-base">
        <div className="font-medium">{row.original.importFormatName || '-'}</div>
        <div className="text-gray-600 mt-1">{row.original.importFileName}</div>
      </div>
    ),
  },
  {
    accessorKey: 'importDateTime',
    header: t('order.import-history:table.dateTime'),
    cell: ({ row }) => <div className="text-base">{row.original.importDateTime}</div>,
  },
  {
    accessorKey: 'orderCount',
    header: t('order.import-history:table.counts'),
    cell: ({ row }) => (
      <div className="text-base">
        {t('order.import-history:table.countsValue', {
          orderCount: row.original.orderCount,
          rowCount: row.original.csvRecordCount,
        })}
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
            <ViewMoreVerticalIcon className="h-4 w-4 text-gray-500" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-1 text-gray-700">
          <div className="space-y-1">
            <Button variant="ghost" asChild className="py-1.5 hover:bg-gray-100 rounded">
              <Link
                to={PageDef[PageEnum.ORDER_IMPORT_RESULT].path}
                params={{ batchNo: row.original.batchNo }}
                preload={false}
              >
                <ClipboardListIcon />
                <span className="ml-2">{t('order.import-history:table.actions.detail')}</span>
              </Link>
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
  },
];

export const OrderImportDataTable = ({
  rows,
  totalCount = rows.length,
  pageSize = DEFAULT_LIMIT,
  currentPage = DEFAULT_PAGE,
  onPageChange,
  isLoading = false,
}: OrderImportDataTableProps) => {
  const columns = useMemo(() => createColumns(), []);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <OrderImportDataTableEl
      data={rows}
      columns={columns}
      pageSize={pageSize}
      currentPage={currentPage}
      totalCount={totalCount}
      isServerSide={true}
      onPageChange={onPageChange}
      toolbarContent={
        <div className="flex items-center gap-4">
          <span className="text-gray-600">
            {t('order.import-history:table.totalCount', { total: totalCount })}
          </span>
        </div>
      }
    />
  );
};

export default OrderImportDataTable;
