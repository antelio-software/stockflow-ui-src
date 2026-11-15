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
import { INVOICE_STATUS_CODE } from '../../../../shared/constants/const';
import { ALLIANCE_NO_HIDE_INVOICE_DOWNLOAD, DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import { useAuthStore } from '../../../auth/store';
import type { InvoiceListItemDto } from '../../dtos/invoice-dto';
import { useInvoiceListQuery } from '../../hooks';

const InvoiceListDataTableEl = (props: DataTableProps<InvoiceListItemDto, unknown>) =>
  DataTable(props);

type InvoiceRow = InvoiceListItemDto;

const joinClassNames = (...classes: Array<string | undefined>) => classes.filter(Boolean).join(' ');

const getCancelledRowTextClass = (invoice: InvoiceRow) =>
  invoice.statusCode === INVOICE_STATUS_CODE.CANCELLED ? 'text-gray-500' : undefined;

const getInvoiceCellClassName = (invoice: InvoiceRow, baseClassName: string) =>
  joinClassNames(baseClassName, getCancelledRowTextClass(invoice));

const createInvoiceColumns = (
  onClickInvoiceNumber: (yearMonth: string) => void,
  onClickDetail: (yearMonth: string) => void,
  onClickDownload: (yearMonth: string, invoiceNumber: string) => void,
  canDownload: boolean,
): ColumnDef<InvoiceRow>[] => [
  {
    accessorKey: 'invoiceMonth',
    meta: {
      sticky: 'left',
    },
    header: t('billing.list:table.header.invoiceMonth'),
    cell: ({ row }) => {
      const month = row.original.invoiceMonth;
      const formatted = DateUtil.formatYearMonth(month);
      if (!month)
        return <div className={getInvoiceCellClassName(row.original, 'text-base')}>-</div>;
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-base')}>{formatted || '-'}</div>
      );
    },
  },
  {
    accessorKey: 'invoiceNumber',
    header: t('billing.list:table.header.invoiceNumber'),
    cell: ({ row }) => {
      const invoiceNumber = row.original.invoiceNumber;
      if (!invoiceNumber)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      if (row.original.statusCode === INVOICE_STATUS_CODE.CANCELLED) {
        return (
          <Button
            variant="text"
            disabled
            className={getInvoiceCellClassName(row.original, '!no-underline text-base')}
          >
            {invoiceNumber}
          </Button>
        );
      }
      return (
        <Button
          variant="text"
          onClick={() => onClickInvoiceNumber(row.original.invoiceMonth)}
          className="text-base text-primary hover:underline"
        >
          {invoiceNumber}
        </Button>
      );
    },
  },
  {
    accessorKey: 'totalInvoiceAmount',
    header: t('billing.list:table.header.totalInvoiceAmount'),
    cell: ({ row }) => {
      const amount = row.original.totalInvoiceAmount;
      if (amount === null || amount === undefined)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      const { symbol, value } = CurrencyUtil.formatParts(amount);
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-right font-bold text-base')}>
          <span className="text-base">{symbol}</span>
          <span className="text-lg">{value}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'subtotalBeforeDiscountTaxable',
    header: t('billing.list:table.header.subtotalBeforeDiscountTaxable'),
    cell: ({ row }) => {
      const amount = row.original.subtotalBeforeDiscountTaxable;
      if (amount === null || amount === undefined)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-right text-base')}>
          {CurrencyUtil.format(amount)}
        </div>
      );
    },
  },
  {
    accessorKey: 'discountSubtotalTaxable',
    header: t('billing.list:table.header.discountSubtotalTaxable'),
    cell: ({ row }) => {
      const amount = row.original.discountSubtotalTaxable;
      if (amount === null || amount === undefined)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-right text-base')}>
          {CurrencyUtil.format(amount)}
        </div>
      );
    },
  },
  {
    accessorKey: 'consumptionTax',
    header: t('billing.list:table.header.consumptionTax'),
    cell: ({ row }) => {
      const amount = row.original.consumptionTax;
      if (amount === null || amount === undefined)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-right text-base')}>
          {CurrencyUtil.format(amount)}
        </div>
      );
    },
  },
  {
    accessorKey: 'subtotalNonTaxable',
    header: t('billing.list:table.header.subtotalNonTaxable'),
    cell: ({ row }) => {
      const amount = row.original.subtotalNonTaxable;
      if (amount === null || amount === undefined)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-right text-base')}>
          {CurrencyUtil.format(amount)}
        </div>
      );
    },
  },
  {
    accessorKey: 'issueDate',
    header: t('billing.list:table.header.issueDate'),
    cell: ({ row }) => {
      const date = row.original.issueDate;
      if (!date)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-base')}>
          {DateUtil.formatDateToYYYYMMDD(new Date(date)) || '-'}
        </div>
      );
    },
  },
  {
    accessorKey: 'paymentDueDate',
    header: t('billing.list:table.header.paymentDueDate'),
    cell: ({ row }) => {
      const date = row.original.paymentDueDate;
      if (!date)
        return (
          <div className={getInvoiceCellClassName(row.original, 'text-center text-base')}>-</div>
        );
      return (
        <div className={getInvoiceCellClassName(row.original, 'text-base')}>
          {DateUtil.formatDateToYYYYMMDD(new Date(date)) || '-'}
        </div>
      );
    },
  },
  {
    accessorKey: 'statusCode',
    header: () => (
      <span className="whitespace-nowrap">{t('billing.list:table.header.status')}</span>
    ),
    minSize: 140,
    cell: ({ row }) => {
      const statusCode = row.original.statusCode;
      const statusLabels: Record<string, string> = {
        [INVOICE_STATUS_CODE.SCHEDULED]: t('billing.list:table.status.scheduled'),
        [INVOICE_STATUS_CODE.CONFIRMED]: t('billing.list:table.status.confirmed'),
        [INVOICE_STATUS_CODE.CANCELLED]: t('billing.list:table.status.cancelled'),
      };
      const statusColors: Record<string, string> = {
        [INVOICE_STATUS_CODE.SCHEDULED]: 'bg-gray-400',
        [INVOICE_STATUS_CODE.CONFIRMED]: 'bg-green-400',
        [INVOICE_STATUS_CODE.CANCELLED]: 'bg-yellow-400',
      };
      return (
        <div className="inline-flex min-w-max items-center gap-2 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-base">
          <div className={`w-2 h-2 rounded-full ${statusColors[statusCode] || 'bg-gray-400'}`} />
          <span className="whitespace-nowrap font-semibold text-gray-500">
            {statusLabels[statusCode] || statusCode}
          </span>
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
    cell: ({ row }) => {
      if (row.original.statusCode === INVOICE_STATUS_CODE.CANCELLED) return null;
      const isConfirmed = row.original.statusCode === INVOICE_STATUS_CODE.CONFIRMED;
      return (
        <div className="invoice-row-action-button">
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
                  onClick={() => onClickDetail(row.original.invoiceMonth)}
                >
                  <div className="flex gap-2 items-center">
                    <PropertyInvoiceIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      {t('billing.list:table.action.detail')}
                    </span>
                  </div>
                </Button>
                {isConfirmed && canDownload && (
                  <Button
                    variant="ghost"
                    className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                    onClick={() =>
                      onClickDownload(row.original.invoiceMonth, row.original.invoiceNumber ?? '')
                    }
                  >
                    <div className="flex gap-2 items-center">
                      <DownloadIcon className="h-4 w-4 flex-shrink-0" />
                      <span className="whitespace-nowrap">
                        {t('billing.list:table.action.download')}
                      </span>
                    </div>
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      );
    },
    enableSorting: false,
  },
];

type InvoiceListDataTableProps = {
  onClickInvoiceNumber: (yearMonth: string) => void;
  onClickDetail: (yearMonth: string) => void;
  onClickDownload: (yearMonth: string, invoiceNumber: string) => void;
};

const InvoiceListDataTable: React.FC<InvoiceListDataTableProps> = ({
  onClickInvoiceNumber,
  onClickDetail,
  onClickDownload,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const allianceNo = useAuthStore((state) => state.allianceNo);
  const canDownload = allianceNo !== ALLIANCE_NO_HIDE_INVOICE_DOWNLOAD;

  const apiParams = {
    offset: (currentPage - 1) * DEFAULT_LIMIT,
    limit: DEFAULT_LIMIT,
  };

  const { data, isLoading, isFetching } = useInvoiceListQuery(apiParams);

  const invoices = data || [];
  const totalCount = invoices.length;

  const invoiceColumns = useMemo(
    () => createInvoiceColumns(onClickInvoiceNumber, onClickDetail, onClickDownload, canDownload),
    [onClickInvoiceNumber, onClickDetail, onClickDownload, canDownload],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <InvoiceListDataTableEl
          data={invoices}
          columns={invoiceColumns}
          pageSize={DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          toolbarContent={
            <div className="text-base text-gray-600">
              {t('billing.list:itemsCount', { count: totalCount })}
            </div>
          }
        />
      )}
    </>
  );
};

export default InvoiceListDataTable;
