import {
  AddIcon,
  Button,
  DataTable,
  type DataTableProps,
  EditIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../../shared/constants/ui';
import type { InternalEcCustomerDto } from '../../dtos/dto';

const DeliveriesDataTableEl = (props: DataTableProps<InternalEcCustomerDto, unknown>) =>
  DataTable(props);

const buildAddress = (customer: InternalEcCustomerDto) => {
  const addressParts = [
    customer.zipCode ?? '',
    customer.prefName ?? '',
    customer.address1 ?? '',
    customer.address2 ?? '',
    customer.address3 ?? '',
  ].filter((value) => value.trim().length > 0);
  return addressParts.join(' ');
};

const createColumns = (
  onEdit: (row: InternalEcCustomerDto) => void,
): ColumnDef<InternalEcCustomerDto>[] => [
  {
    accessorKey: 'ecCustomerCode',
    header: () => (
      <span className="text-gray-500">{t('setting.deliveries:table.header.ecCustomerId')}</span>
    ),
    cell: ({ row }) => {
      const ecCustomerCode = row.original.ecCustomerCode?.trim();
      if (!ecCustomerCode) {
        return <span className="text-gray-600 text-base">-</span>;
      }
      return (
        <button
          type="button"
          className="text-base text-primary hover:underline"
          onClick={() => onEdit(row.original)}
        >
          {ecCustomerCode}
        </button>
      );
    },
  },
  {
    accessorKey: 'name',
    header: () => (
      <span className="text-gray-500">{t('setting.deliveries:table.header.ecCustomer')}</span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 text-base">{row.original.name?.trim() || '(blank)'}</span>
    ),
  },
  {
    id: 'address',
    header: () => (
      <span className="text-gray-500">{t('setting.deliveries:table.header.address')}</span>
    ),
    cell: ({ row }) => {
      const address = buildAddress(row.original);
      return <span className="text-gray-600 text-base">{address || '-'}</span>;
    },
  },
  {
    accessorKey: 'phone',
    header: () => (
      <span className="text-gray-500">{t('setting.deliveries:table.header.phone')}</span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 text-base">{row.original.phone?.trim() || '(blank)'}</span>
    ),
  },
  {
    accessorKey: 'eMail',
    header: () => (
      <span className="text-gray-500">{t('setting.deliveries:table.header.email')}</span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 text-base">{row.original.eMail?.trim() || '(blank)'}</span>
    ),
  },
  {
    accessorKey: 'memo',
    header: () => (
      <span className="text-gray-500">{t('setting.deliveries:table.header.memo')}</span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 text-base">{row.original.memo?.trim() || '(blank)'}</span>
    ),
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: () => <div className="w-full" />,
    cell: ({ row }) => (
      <div className="w-full flex items-center justify-center">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="p-1 hover:bg-gray-100 rounded-full">
              <ViewMoreVerticalIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="p-1 w-25">
            <div className="space-y-1">
              <Button variant="ghost" asChild className="py-1.5 hover:bg-gray-100 rounded">
                <Link
                  to={PageDef[PageEnum.SETTINGS_DELIVERIES_EDIT].path}
                  params={{ ecCustomerCode: row.original.ecCustomerCode }}
                  preload={false}
                >
                  <div className="flex gap-2 items-center">
                    <EditIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      {t('setting.shops:table.action.edit')}
                    </span>
                  </div>
                </Link>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
    enableSorting: false,
  },
];

type DeliveriesDataTableProps = {
  data: InternalEcCustomerDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onCreate: () => void;
  onBulkCreate: () => void;
  onEdit: (row: InternalEcCustomerDto) => void;
};

const DeliveriesDataTable: React.FC<DeliveriesDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onCreate,
  onBulkCreate,
  onEdit,
}) => {
  const columns = useMemo(() => createColumns(onEdit), [onEdit]);
  const lastColumnWidthClass =
    '[&_th:last-child]:w-[56px] [&_th:last-child]:min-w-[56px] [&_th:last-child]:max-w-[56px] [&_td:last-child]:w-[56px] [&_td:last-child]:min-w-[56px] [&_td:last-child]:max-w-[56px]';

  return (
    <div className={`deliveries-table ${lastColumnWidthClass}`}>
      <DeliveriesDataTableEl
        data={data}
        columns={columns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
        toolbarContent={
          <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-base text-gray-800">
              {t('setting.deliveries:table.toolbar.totalCount', { total: totalCount })}
            </div>
            <div className="flex items-center gap-2 max-md:w-full">
              <Button
                size="sm"
                onClick={onCreate}
                className="h-9 px-3 max-md:flex-1 max-md:min-w-0"
              >
                <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                <span className="truncate">{t('setting.deliveries:table.toolbar.create')}</span>
              </Button>
              <Button
                size="sm"
                onClick={onBulkCreate}
                className="h-9 px-3 max-md:flex-1 max-md:min-w-0"
              >
                <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                <span className="truncate">{t('setting.deliveries:table.toolbar.bulk')}</span>
              </Button>
            </div>
          </div>
        }
      />
    </div>
  );
};

export default DeliveriesDataTable;
