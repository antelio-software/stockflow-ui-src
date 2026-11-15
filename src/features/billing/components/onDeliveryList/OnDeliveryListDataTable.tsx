import {
  Button,
  DataTable,
  type DataTableProps,
  DownloadIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PropertyInvoiceIcon,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import type { CodListItemDto } from '../../dtos/invoice-dto';
import { useCodListQuery } from '../../hooks';

const OnDeliveryListDataTableEl = (props: DataTableProps<CodListItemDto, unknown>) =>
  DataTable(props);

type CodRow = CodListItemDto;

const createCodColumns = (
  onClickDetail: (yearMonth: string) => void,
  onDownload: (yearMonth: string) => void,
): ColumnDef<CodRow>[] => [
  {
    accessorKey: 'codYearMonth',
    header: t('billing.on-delivery:table.header.targetMonth'),
    cell: ({ row }) => {
      const month = row.original.codYearMonth;
      if (!month) return <div className="text-center text-base">-</div>;
      const formatted = DateUtil.formatYearMonth(month);
      return <div className="text-base">{formatted || month}</div>;
    },
  },
  {
    accessorKey: 'issueDate',
    header: t('billing.on-delivery:table.header.issueDate'),
    cell: ({ row }) => {
      const date = row.original.issueDate;
      if (!date) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">{DateUtil.formatDateToYYYYMMDD(new Date(date)) || '-'}</div>
      );
    },
  },
  {
    accessorKey: 'scheduledPaymentDate',
    header: t('billing.on-delivery:table.header.scheduledPaymentDate'),
    cell: ({ row }) => {
      const date = row.original.scheduledPaymentDate;
      if (!date) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">{DateUtil.formatDateToYYYYMMDD(new Date(date)) || '-'}</div>
      );
    },
  },
  {
    accessorKey: 'totalPaymentAmount',
    header: t('billing.on-delivery:table.header.totalPaymentAmount'),
    cell: ({ row }) => {
      const amount = row.original.totalPaymentAmount;
      if (amount === null || amount === undefined)
        return <div className="text-center text-base">-</div>;
      const { symbol, value } = CurrencyUtil.formatParts(amount);
      return (
        <div className="text-right font-bold">
          <span className="text-base">{symbol}</span>
          <span className="text-lg">{value}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'codAmount',
    header: t('billing.on-delivery:table.header.codAmount'),
    cell: ({ row }) => {
      const amount = row.original.codAmount;
      if (amount === null || amount === undefined)
        return <div className="text-center text-base">-</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(amount)}</div>;
    },
  },
  {
    accessorKey: 'codFee',
    header: t('billing.on-delivery:table.header.codFee'),
    cell: ({ row }) => {
      const amount = row.original.codFee;
      if (amount === null || amount === undefined)
        return <div className="text-center text-base">-</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(amount)}</div>;
    },
  },
  {
    accessorKey: 'administrativeFee',
    header: t('billing.on-delivery:table.header.administrativeFee'),
    cell: ({ row }) => {
      const amount = row.original.administrativeFee;
      if (amount === null || amount === undefined)
        return <div className="text-center text-base">-</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(amount)}</div>;
    },
  },
  {
    accessorKey: 'status',
    header: t('billing.on-delivery:table.header.status'),
    cell: ({ row }) => {
      const status = row.original.status;
      if (!status) return <div className="text-center text-base">-</div>;
      const statusLabels: Record<string, string> = {
        Issued: t('billing.on-delivery:table.status.issued'),
      };
      const statusColors: Record<string, string> = {
        Issued: 'bg-green-400',
      };
      return (
        <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-gray-100">
          <div className={`w-2 h-2 rounded-full ${statusColors[status] || 'bg-gray-400'}`} />
          <span className="text-base">{statusLabels[status] || status}</span>
        </div>
      );
    },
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
        <PopoverContent className="p-1 w-auto min-w-[160px]" side="left" align="end">
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
              onClick={() => {
                onClickDetail(row.original.codYearMonth);
              }}
            >
              <div className="flex gap-2 items-center">
                <PropertyInvoiceIcon className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">
                  {t('billing.on-delivery:table.action.detail')}
                </span>
              </div>
            </Button>
            <Button
              variant="ghost"
              className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
              onClick={() => {
                onDownload(row.original.codYearMonth);
              }}
            >
              <div className="flex gap-2 items-center">
                <DownloadIcon className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">
                  {t('billing.on-delivery:table.action.download')}
                </span>
              </div>
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
    enableSorting: false,
  },
];

type OnDeliveryListDataTableProps = {
  onClickDetail: (yearMonth: string) => void;
  onDownload: (yearMonth: string) => void;
};

const OnDeliveryListDataTable: React.FC<OnDeliveryListDataTableProps> = ({
  onClickDetail,
  onDownload,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();

  const { data, isLoading, isFetching } = useCodListQuery();
  const codList = data || [];

  const totalCount = codList.length;

  const codColumns = useMemo(
    () => createCodColumns(onClickDetail, onDownload),
    [onClickDetail, onDownload],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <OnDeliveryListDataTableEl
          data={codList}
          columns={codColumns}
          pageSize={DEFAULT_LIMIT}
          isServerSide={false}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          toolbarContent={
            <div className="text-base text-gray-600">
              {t('billing.on-delivery:itemsCount', { count: totalCount })}
            </div>
          }
        />
      )}
    </>
  );
};

export default OnDeliveryListDataTable;
