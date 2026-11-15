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
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import type { ReturnFeeItemApiDto } from '../../dtos/invoice-dto';

const ReturnFeeDataTableEl = (props: DataTableProps<ReturnFeeItemApiDto, unknown>) =>
  DataTable(props);

type ReturnFeeRow = ReturnFeeItemApiDto;

const createReturnFeeColumns = (): ColumnDef<ReturnFeeRow>[] => [
  {
    accessorKey: 'dateReturn',
    header: t('billing.fee-detail:table.date'),
    cell: ({ row }) => {
      const dateReturn = row.original.dateReturn;
      if (!dateReturn) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">
          {DateUtil.formatDateToYYYYMMDD(new Date(dateReturn)) || dateReturn}
        </div>
      );
    },
  },
  {
    accessorKey: 'returnNo',
    header: t('billing.fee-detail:table.returnManagementNumber'),
    cell: ({ row }) => {
      const returnNo = row.original.returnNo;
      if (!returnNo) return <div className="text-center text-base">-</div>;
      return (
        <Link
          to={PageDef[PageEnum.RETURNS].path}
          search={{ returnNo }}
          className="text-base text-primary hover:underline"
        >
          {returnNo}
        </Link>
      );
    },
  },
  {
    accessorKey: 'dateOrder',
    header: t('billing.fee-detail:table.dateOrder'),
    cell: ({ row }) => {
      const dateOrder = row.original.dateReturn;
      if (!dateOrder) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">
          {DateUtil.formatDateToYYYYMMDD(new Date(dateOrder)) || dateOrder}
        </div>
      );
    },
  },
  {
    accessorKey: 'shippingName',
    header: t('billing.fee-detail:table.name'),
    cell: ({ row }) => {
      const shippingName = row.original.shippingName;
      if (!shippingName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{shippingName}</div>;
    },
  },
  {
    accessorKey: 'returnReason',
    header: t('billing.fee-detail:table.returnReason'),
    cell: ({ row }) => {
      const returnReason = row.original.returnReason;
      if (!returnReason) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{returnReason}</div>;
    },
  },
  {
    accessorKey: 'transPaymentMethodName',
    header: t('billing.fee-detail:table.departureArrival'),
    cell: ({ row }) => {
      const transPaymentMethodName = row.original.transPaymentMethodName;
      if (!transPaymentMethodName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{transPaymentMethodName}</div>;
    },
  },
  {
    accessorKey: 'cashOnDeliveryTransInvNo',
    header: t('billing.fee-detail:table.cashOnDeliveryWaybillNumber'),
    cell: ({ row }) => {
      const cashOnDeliveryTransInvNo = row.original.cashOnDeliveryTransInvNo;
      if (!cashOnDeliveryTransInvNo) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{cashOnDeliveryTransInvNo}</div>;
    },
  },
  {
    accessorKey: 'cashOnDeliveryCharge',
    header: t('billing.fee-detail:table.cashOnDeliveryFee'),
    cell: ({ row }) => {
      const cashOnDeliveryCharge = row.original.cashOnDeliveryCharge ?? 0;
      return (
        <div className="text-right text-base">{CurrencyUtil.format(cashOnDeliveryCharge)}</div>
      );
    },
  },
  {
    accessorKey: 'returnCartonCount',
    header: t('billing.fee-detail:table.quantity'),
    cell: ({ row }) => {
      const returnCartonCount = row.original.returnCartonCount ?? 0;
      return <div className="text-right text-base">{returnCartonCount.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'hundlingCharge',
    header: t('billing.fee-detail:table.returnHandlingFee'),
    cell: ({ row }) => {
      const hundlingCharge = row.original.hundlingCharge ?? 0;
      return <div className="text-right text-base">{CurrencyUtil.format(hundlingCharge)}</div>;
    },
  },
  {
    accessorKey: 'amtReturnFee',
    header: t('billing.fee-detail:table.totalBillingAmount'),
    cell: ({ row }) => {
      const amtReturnFee = row.original.amtReturnFee ?? 0;
      if (amtReturnFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return (
        <div className="text-right text-base font-semibold">
          {CurrencyUtil.format(amtReturnFee)}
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
            <Link
              to={PageDef[PageEnum.RETURNS].path}
              search={{ returnNo: row.original.returnNo }}
              className="flex w-full py-1.5 px-2 hover:bg-gray-100 rounded text-left justify-start"
            >
              <div className="flex gap-2 items-center">
                <PropertyInvoiceIcon className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{t('billing.list:table.action.detail')}</span>
              </div>
            </Link>
          </div>
        </PopoverContent>
      </Popover>
    ),
    enableSorting: false,
  },
];

type ReturnFeeDataTableProps = {
  data: ReturnFeeItemApiDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

const ReturnFeeDataTable: React.FC<ReturnFeeDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
}) => {
  const returnFeeColumns = useMemo(() => createReturnFeeColumns(), []);

  return (
    <>
      <ReturnFeeDataTableEl
        data={data}
        columns={returnFeeColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </>
  );
};

export default ReturnFeeDataTable;
