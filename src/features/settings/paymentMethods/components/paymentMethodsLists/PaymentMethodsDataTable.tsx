import {
  AddIcon,
  Button,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import { useMemo } from 'react';
import { DEFAULT_LIMIT } from '../../../../../shared/constants/ui';
import { getECMallBadge } from '../../../../../shared/parts/ECMallBadge';
import type { InternalPaymentMethodDto, PaymentMethodListRow } from '../../dtos/dto';

const SHOP_ID_COMMON_DATA = '(EC site common data)';

const PaymentMethodsDataTableEl = (props: DataTableProps<PaymentMethodListRow, unknown>) =>
  DataTable(props);

const createColumns = (
  onDelete: (row: InternalPaymentMethodDto) => void,
): ColumnDef<PaymentMethodListRow>[] => [
  {
    accessorKey: 'custShopCode',
    header: () => (
      <span className="text-gray-500 inline-block min-w-[8.5rem]">
        {t('setting.payment-methods:table.header.shopId')}
      </span>
    ),
    cell: ({ row }) => {
      const isCommon = 'isCommonData' in row.original && row.original.isCommonData;
      const label = isCommon
        ? SHOP_ID_COMMON_DATA
        : (row.original as InternalPaymentMethodDto).custShopCode || '-';
      return (
        <span className="text-gray-600 inline-block min-w-[8.5rem] whitespace-nowrap text-base">
          {label}
        </span>
      );
    },
  },
  {
    accessorKey: 'ecSiteName',
    header: () => (
      <span className="text-gray-500">{t('setting.payment-methods:table.header.shop')}</span>
    ),
    cell: ({ row }) => {
      const ecSiteName = row.original.ecSiteName;
      const ecSiteCode = 'ecSiteCode' in row.original ? row.original.ecSiteCode : undefined;
      return (
        <div>
          <div className="text-base text-gray-600">{ecSiteName || '-'}</div>
          {ecSiteCode && (
            <div className="flex items-center gap-1.5 mt-1">{getECMallBadge(ecSiteCode)}</div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'paymentMethodNameFrom',
    header: () => (
      <span className="text-gray-500">
        {t('setting.payment-methods:table.header.paymentMethodFrom')}
      </span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 inline-block w-full text-base">
        {row.original.paymentMethodNameFrom || '(blank)'}
      </span>
    ),
  },
  {
    accessorKey: 'paymentMethodNameTo',
    header: () => (
      <span className="text-gray-500">
        {t('setting.payment-methods:table.header.paymentMethodTo')}
      </span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 text-base">{row.original.paymentMethodNameTo || '-'}</span>
    ),
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: () => <div className="w-full" />,
    cell: ({ row }) => {
      const isCommon = 'isCommonData' in row.original && row.original.isCommonData;
      if (isCommon) {
        return <div className="w-full" />;
      }
      return (
        <div className="w-full flex items-center justify-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" className="p-1 hover:bg-gray-100 rounded-full">
                <ViewMoreVerticalIcon className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-1 w-25">
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                  onClick={() => onDelete(row.original as InternalPaymentMethodDto)}
                >
                  <DeleteIcon className="h-4 w-4 mr-2" />
                  <span className="ml-2">{t('setting.payment-methods:table.action.delete')}</span>
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      );
    },
    enableSorting: false,
  },
];

type PaymentMethodsDataTableProps = {
  data: PaymentMethodListRow[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onDelete: (row: InternalPaymentMethodDto) => void;
  onCreate: () => void;
};

const PaymentMethodsDataTable: React.FC<PaymentMethodsDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onDelete,
  onCreate,
}) => {
  const columns = useMemo(() => createColumns(onDelete), [onDelete]);

  return (
    <div className="payment-methods-table overflow-x-auto">
      <style>{`
        .payment-methods-table table th:last-child,
        .payment-methods-table table td:last-child {
          width: 56px;
          min-width: 56px;
          max-width: 56px;
        }
      `}</style>
      <PaymentMethodsDataTableEl
        data={data}
        columns={columns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
        toolbarContent={
          <div className="flex flex-col gap-2 w-full md:flex-row md:items-center md:justify-between">
            <div className="text-base text-gray-800">
              {t('setting.payment-methods:table.toolbar.totalCount', { total: totalCount })}
            </div>
            <Button size="sm" onClick={onCreate} className="h-9 px-3 md:w-full md:w-auto">
              <AddIcon className="mr-2 h-4 w-4" />
              {t('setting.payment-methods:table.toolbar.create')}
            </Button>
          </div>
        }
      />
    </div>
  );
};

export default PaymentMethodsDataTable;
