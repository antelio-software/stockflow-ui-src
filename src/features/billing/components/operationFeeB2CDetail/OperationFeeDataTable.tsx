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
import { StringUtil } from '../../../../utils/stringUtil';
import type { OperationFeeItemApiDto } from '../../dtos/invoice-dto';

const OperationFeeDataTableEl = (props: DataTableProps<OperationFeeItemApiDto, unknown>) =>
  DataTable(props);

type OperationFeeRow = OperationFeeItemApiDto;

const createOperationFeeColumns = (): ColumnDef<OperationFeeRow>[] => [
  {
    accessorKey: 'dateShip',
    header: t('billing.fee-detail:table.dateShip'),
    cell: ({ row }) => {
      const dateShip = row.original.dateShip;
      if (!dateShip) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">
          {DateUtil.formatDateToYYYYMMDD(new Date(dateShip)) || dateShip}
        </div>
      );
    },
  },
  {
    accessorKey: 'shipID',
    header: t('billing.fee-detail:table.shipID'),
    cell: ({ row }) => {
      const shipID = row.original.shipID;
      if (!shipID) return <div className="text-center text-base">-</div>;
      return (
        <Link
          to={PageDef[PageEnum.ORDER_SHIPPED_LIST].path}
          search={{ shipId: shipID, dateShipFrom: '' }}
          className="text-base text-primary hover:underline"
        >
          {StringUtil.truncateText(shipID)}
        </Link>
      );
    },
  },
  {
    accessorKey: 'transporterName',
    header: t('billing.fee-detail:table.transporterName'),
    cell: ({ row }) => {
      const transporterName = row.original.transporterName;
      if (!transporterName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{transporterName}</div>;
    },
  },
  {
    accessorKey: 'cartonSize',
    header: t('billing.fee-detail:table.cartonSize'),
    cell: ({ row }) => {
      const cartonSize = row.original.cartonSize;
      if (!cartonSize || cartonSize.length === 0)
        return <div className="text-center text-base">-</div>;
      return <div className="text-base">{cartonSize.join(', ')}</div>;
    },
  },
  {
    accessorKey: 'qtyOrder',
    header: t('billing.fee-detail:table.qtyOrder'),
    cell: ({ row }) => {
      const qtyOrder = row.original.qtyOrder;
      return <div className="text-right text-base">{qtyOrder.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'qtyInclude',
    header: t('billing.fee-detail:table.qtyInclude'),
    cell: ({ row }) => {
      const qtyInclude = row.original.qtyInclude;
      return <div className="text-right text-base">{qtyInclude.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'amtDelivFee',
    header: t('billing.fee-detail:table.billingUnitPrice'),
    cell: ({ row }) => {
      const amtDelivFee = row.original.amtDelivFee;
      if (amtDelivFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(amtDelivFee)}</div>;
    },
  },
  {
    accessorKey: 'amtOperationFee',
    header: t('billing.fee-detail:table.additionalFee'),
    cell: ({ row }) => {
      const amtOperationFee = row.original.amtOperationFee;
      if (amtOperationFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(amtOperationFee)}</div>;
    },
  },
  {
    accessorKey: 'amtIncludeFee',
    header: t('billing.fee-detail:table.amtIncludeFee'),
    cell: ({ row }) => {
      const amtIncludeFee = row.original.amtIncludeFee;
      if (amtIncludeFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(amtIncludeFee)}</div>;
    },
  },
  {
    accessorKey: 'amtCharge',
    header: t('billing.fee-detail:table.amtCharge'),
    cell: ({ row }) => {
      const amtCharge = row.original.amtCharge;
      if (amtCharge === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return (
        <div className="text-right text-base font-semibold">{CurrencyUtil.format(amtCharge)}</div>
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
              to={PageDef[PageEnum.ORDER_SHIPPED_LIST].path}
              search={{ shipId: row.original.shipID, dateShipFrom: '' }}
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

type OperationFeeDataTableProps = {
  data: OperationFeeItemApiDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

const OperationFeeDataTable: React.FC<OperationFeeDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
}) => {
  const operationFeeColumns = useMemo(() => createOperationFeeColumns(), []);

  return (
    <>
      <OperationFeeDataTableEl
        data={data}
        columns={operationFeeColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </>
  );
};

export default OperationFeeDataTable;
