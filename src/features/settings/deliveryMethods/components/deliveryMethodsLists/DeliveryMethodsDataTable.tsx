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
import type { DeliveryMethodListRow, InternalDeliveryMethodDto } from '../../dtos/dto';

const SHOP_ID_COMMON_DATA = '(EC site common data)';

const DeliveryMethodsDataTableEl = (props: DataTableProps<DeliveryMethodListRow, unknown>) =>
  DataTable(props);

const createColumns = (
  onDelete: (row: InternalDeliveryMethodDto) => void,
): ColumnDef<DeliveryMethodListRow>[] => [
  {
    accessorKey: 'custShopCode',
    header: () => (
      <span className="text-gray-500 inline-block min-w-[8.5rem]">
        {t('setting.delivery-methods:table.header.shopId')}
      </span>
    ),
    cell: ({ row }) => {
      const isCommon = 'isCommonData' in row.original && row.original.isCommonData;
      const label = isCommon
        ? SHOP_ID_COMMON_DATA
        : (row.original as InternalDeliveryMethodDto).custShopCode || '-';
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
      <span className="text-gray-500">{t('setting.delivery-methods:table.header.shop')}</span>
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
    accessorKey: 'transporterNameFrom',
    header: () => (
      <span className="text-gray-500">
        {t('setting.delivery-methods:table.header.transporterFrom')}
      </span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 inline-block w-full text-base">
        {row.original.transporterNameFrom || '(blank)'}
      </span>
    ),
  },
  {
    accessorKey: 'transporterNameTo',
    header: () => (
      <span className="text-gray-500">
        {t('setting.delivery-methods:table.header.transporterTo')}
      </span>
    ),
    cell: ({ row }) => (
      <span className="text-gray-600 text-base">{row.original.transporterNameTo || '-'}</span>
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
                  onClick={() => onDelete(row.original as InternalDeliveryMethodDto)}
                >
                  <DeleteIcon className="h-4 w-4 mr-2" />
                  <span className="ml-2">{t('setting.delivery-methods:table.action.delete')}</span>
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

type DeliveryMethodsDataTableProps = {
  data: DeliveryMethodListRow[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onDelete: (row: InternalDeliveryMethodDto) => void;
  onCreate: () => void;
};

const DeliveryMethodsDataTable: React.FC<DeliveryMethodsDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onDelete,
  onCreate,
}) => {
  const columns = useMemo(() => createColumns(onDelete), [onDelete]);

  return (
    <div className="delivery-methods-table overflow-x-auto">
      <style>{`
        .delivery-methods-table table th:last-child,
        .delivery-methods-table table td:last-child {
          width: 56px;
          min-width: 56px;
          max-width: 56px;
        }
      `}</style>
      <DeliveryMethodsDataTableEl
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
              {t('setting.delivery-methods:table.toolbar.totalCount', { total: totalCount })}
            </div>
            <Button size="sm" onClick={onCreate} className="h-9 px-3 md:w-full md:w-auto">
              <AddIcon className="mr-2 h-4 w-4" />
              {t('setting.delivery-methods:table.toolbar.create')}
            </Button>
          </div>
        }
      />
    </div>
  );
};

export default DeliveryMethodsDataTable;
