import {
  Button,
  DataTable,
  type DataTableProps,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PropertyInvoiceIcon,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import type { OperationFeeDetailItemDto } from '../../dtos/invoice-dto';

const OperationFeeDataTableEl = (props: DataTableProps<OperationFeeDetailItemDto, unknown>) =>
  DataTable(props);

type OperationFeeRow = OperationFeeDetailItemDto;

const createOperationFeeColumns = (): ColumnDef<OperationFeeRow>[] => [
  {
    accessorKey: 'date',
    header: t('billing.fee-detail:table.dateShip'),
    cell: ({ row }) => {
      const date = row.original.date;
      if (!date) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">{DateUtil.formatDateToYYYYMMDD(new Date(date)) || date}</div>
      );
    },
  },
  {
    accessorKey: 'shipmentNumber',
    header: t('billing.fee-detail:table.shipID'),
    cell: ({ row }) => {
      const shipmentNumber = row.original.shipmentNumber;
      if (!shipmentNumber) return <div className="text-center text-base">-</div>;
      return (
        <Link
          to={PageDef[PageEnum.ORDER_SHIPPED_LIST].path}
          search={{ shipId: row.original.shipmentNumber }}
          className="text-base text-primary hover:underline"
        >
          {StringUtil.truncateText(shipmentNumber)}
        </Link>
      );
    },
  },
  {
    accessorKey: 'deliveryMethod',
    header: t('billing.fee-detail:table.transporterName'),
    cell: ({ row }) => {
      const deliveryMethod = row.original.deliveryMethod;
      if (!deliveryMethod) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{deliveryMethod}</div>;
    },
  },
  {
    accessorKey: 'size',
    header: t('billing.fee-detail:table.cartonSize'),
    cell: ({ row }) => {
      const size = row.original.size;
      if (!size) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{size}</div>;
    },
  },
  {
    accessorKey: 'quantity',
    header: t('billing.fee-detail:table.qtyOrder'),
    cell: ({ row }) => {
      const quantity = row.original.quantity;
      return <div className="text-right text-base">{quantity.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'bundledQuantity',
    header: t('billing.fee-detail:table.qtyInclude'),
    cell: ({ row }) => {
      const bundledQuantity = row.original.bundledQuantity;
      return <div className="text-right text-base">{bundledQuantity.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'billingUnitPrice',
    header: t('billing.fee-detail:table.billingUnitPrice'),
    cell: ({ row }) => {
      const billingUnitPrice = row.original.billingUnitPrice;
      if (billingUnitPrice === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(billingUnitPrice)}</div>;
    },
  },
  {
    accessorKey: 'additionalFee',
    header: t('billing.fee-detail:table.additionalFee'),
    cell: ({ row }) => {
      const additionalFee = row.original.additionalFee;
      if (additionalFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(additionalFee)}</div>;
    },
  },
  {
    accessorKey: 'bundledFee',
    header: t('billing.fee-detail:table.amtIncludeFee'),
    cell: ({ row }) => {
      const bundledFee = row.original.bundledFee;
      if (bundledFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(bundledFee)}</div>;
    },
  },
  {
    accessorKey: 'totalBillingAmount',
    header: t('billing.fee-detail:table.amtCharge'),
    cell: ({ row }) => {
      const total = row.original.totalBillingAmount;
      if (total === 0) return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base font-semibold">{CurrencyUtil.format(total)}</div>;
    },
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: '',
    cell: () => (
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
                // TODO: Navigate to shipment detail (Operation Fee item detail)
              }}
            >
              <div className="flex gap-2 items-center">
                <PropertyInvoiceIcon className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{t('billing.list:table.action.detail')}</span>
              </div>
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
    enableSorting: false,
  },
];

type OperationFeeDataTableProps = {
  data: OperationFeeDetailItemDto[];
  totalCount: number;
};

const OperationFeeDataTable: React.FC<OperationFeeDataTableProps> = ({ data, totalCount }) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();

  const operationFeeColumns = useMemo(() => createOperationFeeColumns(), []);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <>
      <OperationFeeDataTableEl
        data={data}
        columns={operationFeeColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={false}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={handlePageChange}
      />
    </>
  );
};

export default OperationFeeDataTable;
