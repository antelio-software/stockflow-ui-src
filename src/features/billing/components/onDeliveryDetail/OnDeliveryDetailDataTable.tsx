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
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import type { CodDetailItemApiDto } from '../../dtos/invoice-dto';

const OnDeliveryDetailDataTableEl = (props: DataTableProps<CodDetailItemApiDto, unknown>) =>
  DataTable(props);

type CodDetailRow = CodDetailItemApiDto;

const buildShippedListSearch = (orderNo: string) => ({
  orderNo,
  dateShipFrom: '',
});

const createCodDetailColumns = (): ColumnDef<CodDetailRow>[] => [
  {
    accessorKey: 'dateShip',
    header: t('billing.on-delivery-detail:table.header.date'),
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
    accessorKey: 'store',
    header: t('billing.on-delivery-detail:table.header.store'),
    cell: ({ row }) => {
      const custShopName = row.original.custShopName;
      const ecSiteCode = row.original.ecSiteCode;
      if (!custShopName) return <div className="text-center text-base">-</div>;
      return (
        <div>
          <div className="text-base">{custShopName}</div>
          <div className="flex items-center gap-1.5 mt-1">
            {ecSiteCode && getECMallBadge(ecSiteCode)}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'orderNo',
    header: t('billing.on-delivery-detail:table.header.orderNumber'),
    cell: ({ row }) => {
      const orderNo = row.original.orderNo;
      if (!orderNo) return <div className="text-center text-base">-</div>;
      return (
        <Link
          to={PageDef[PageEnum.ORDER_SHIPPED_LIST].path}
          search={buildShippedListSearch(orderNo)}
          className="text-base text-primary hover:underline"
        >
          {StringUtil.truncateText(orderNo)}
        </Link>
      );
    },
  },
  {
    accessorKey: 'transInvNo',
    header: t('billing.on-delivery-detail:table.header.inquiryNumber'),
    cell: ({ row }) => {
      const transInvNo = row.original.transInvNo;
      if (!transInvNo) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{transInvNo}</div>;
    },
  },
  {
    accessorKey: 'cashOnDeliveryCharge',
    header: t('billing.on-delivery-detail:table.header.codAmount'),
    cell: ({ row }) => {
      const cashOnDeliveryCharge = row.original.cashOnDeliveryCharge ?? 0;
      return (
        <div className="text-right text-base">{CurrencyUtil.format(cashOnDeliveryCharge)}</div>
      );
    },
  },
  {
    accessorKey: 'amtHundlingCharge',
    header: t('billing.on-delivery-detail:table.header.fee'),
    cell: ({ row }) => {
      const amtHundlingCharge = row.original.amtHundlingCharge ?? 0;
      return <div className="text-right text-base">{CurrencyUtil.format(amtHundlingCharge)}</div>;
    },
  },
  {
    accessorKey: 'transporterName',
    header: t('billing.on-delivery-detail:table.header.shippingCompany'),
    cell: ({ row }) => {
      const transporterName = row.original.transporterName;
      if (!transporterName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{transporterName}</div>;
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
      const orderNo = row.original.orderNo;
      if (!orderNo) return null;
      return (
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
                search={buildShippedListSearch(orderNo)}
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
      );
    },
    enableSorting: false,
  },
];

type OnDeliveryDetailDataTableProps = {
  data: CodDetailItemApiDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

const OnDeliveryDetailDataTable: React.FC<OnDeliveryDetailDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
}) => {
  const codDetailColumns = useMemo(() => createCodDetailColumns(), []);

  return (
    <>
      <OnDeliveryDetailDataTableEl
        data={data}
        columns={codDetailColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </>
  );
};

export default OnDeliveryDetailDataTable;
