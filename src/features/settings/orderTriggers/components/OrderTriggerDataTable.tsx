import {
  Badge,
  Button,
  CheckIcon,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  EditIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
  toast,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import type { InternalOrderTriggerDto } from '../dto';
import { useUpdateOrderTriggerEnabled } from '../hooks';

const OrderTriggerDataTableEl = (props: DataTableProps<InternalOrderTriggerDto, unknown>) =>
  DataTable(props);

type OrderTriggerRow = InternalOrderTriggerDto;
const STATUS_BADGE_HOVER_MESSAGE = t('setting.order-triggers:table.statusBadge.hoverMessage');

const formatEffectivePeriod = (startDate?: string | null, endDate?: string | null): string => {
  const hasStart = Boolean(startDate?.trim());
  const hasEnd = Boolean(endDate?.trim());
  if (!hasStart && !hasEnd) {
    return '-';
  }
  if (hasStart && hasEnd) {
    return `${startDate} ~ ${endDate}`;
  }
  if (hasStart) {
    return `${startDate} ~`;
  }
  return `~ ${endDate}`;
};

const createOrderTriggerColumns = (
  onStatusToggle: (triggerId: number, enabled: boolean) => void,
  onEdit: (triggerId: number) => void,
  onDuplicate: (triggerId: number) => void,
  onDelete: (triggerId: number) => void,
): ColumnDef<OrderTriggerRow>[] => [
  {
    id: 'status',
    meta: {
      sticky: 'left',
    },
    header: () => (
      <div className="flex h-full w-full items-center justify-start pl-2">
        <span aria-hidden className="inline-flex items-center rounded-full px-2 py-0.5">
          <span className="h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100" />
        </span>
      </div>
    ),
    cell: ({ row }) => {
      const enabled = row.original.enabled;
      const dotColor = enabled ? 'bg-green-500' : 'bg-gray-400';
      const triggerId = row.original.ecOrderTriggerId;

      return (
        <div className="flex h-full w-full items-center justify-start pl-2">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="group/status-badge relative inline-flex cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                aria-label={
                  enabled
                    ? t('setting.order-triggers:table.status.enabled')
                    : t('setting.order-triggers:table.status.disabled')
                }
              >
                <Badge className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-normal text-gray-700">
                  <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
                  <span>
                    {enabled
                      ? t('setting.order-triggers:table.status.enabled')
                      : t('setting.order-triggers:table.status.disabled')}
                  </span>
                </Badge>
                <div className="pointer-events-none absolute left-full top-1/2 z-20 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-gray-200 bg-white px-2 py-1 text-sm text-gray-700 shadow-md opacity-0 transition-opacity duration-150 group-hover/status-badge:opacity-100">
                  <span className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-l border-gray-200 bg-white" />
                  <span className="relative">{STATUS_BADGE_HOVER_MESSAGE}</span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="p-1 w-auto min-w-[120px]" side="right" align="start">
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                  onClick={() => onStatusToggle(triggerId, true)}
                >
                  <div className="flex items-center gap-2 w-full">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                    <span className="flex-1">
                      {t('setting.order-triggers:table.status.enabled')}
                    </span>
                    {enabled && <CheckIcon className="h-4 w-4 text-primary flex-shrink-0" />}
                  </div>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                  onClick={() => onStatusToggle(triggerId, false)}
                >
                  <div className="flex items-center gap-2 w-full">
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-400 flex-shrink-0" />
                    <span className="flex-1">
                      {t('setting.order-triggers:table.status.disabled')}
                    </span>
                    {!enabled && <CheckIcon className="h-4 w-4 text-primary flex-shrink-0" />}
                  </div>
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'ecOrderTriggerId',
    header: t('setting.order-triggers:table.header.triggerId'),
    cell: ({ row }) => {
      const triggerId = row.original.ecOrderTriggerId;
      return (
        <button
          type="button"
          className="text-base text-primary hover:underline"
          onClick={() => onEdit(triggerId)}
        >
          {triggerId}
        </button>
      );
    },
  },
  {
    accessorKey: 'store',
    header: t('setting.order-triggers:table.header.store'),
    cell: ({ row }) => {
      const custShopName = row.original.custShopName;
      const ecSiteCode = row.original.ecSiteCode;

      return (
        <div className="text-base">
          <div>{custShopName || '-'}</div>
          {ecSiteCode && (
            <div className="flex items-center gap-1.5 mt-1">{getECMallBadge(ecSiteCode)}</div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'triggerName',
    header: t('setting.order-triggers:table.header.triggerName'),
    cell: ({ row }) => {
      const triggerName = row.original.triggerName;
      return <div className="text-base">{triggerName || '-'}</div>;
    },
  },
  {
    accessorKey: 'effectivePeriod',
    header: t('setting.order-triggers:table.header.effectivePeriod'),
    cell: ({ row }) => {
      const period = formatEffectivePeriod(
        row.original.enableStartDate,
        row.original.enableEndDate,
      );
      return <div className="text-base">{period}</div>;
    },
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
          <PopoverContent className="p-1 w-auto min-w-[120px]" side="left" align="end">
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                asChild
              >
                <Link
                  to={PageDef[PageEnum.SETTINGS_ORDER_TRIGGER_EDIT].path}
                  params={{ triggerId: String(row.original.ecOrderTriggerId) }}
                  preload={false}
                >
                  <div className="flex gap-2 items-center">
                    <EditIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      {t('setting.order-triggers:table.action.edit')}
                    </span>
                  </div>
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                onClick={() => onDuplicate(row.original.ecOrderTriggerId)}
              >
                <div className="flex gap-2 items-center">
                  <EditIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="whitespace-nowrap">
                    {t('setting.order-triggers:table.action.duplicate')}
                  </span>
                </div>
              </Button>
              <Button
                variant="ghost"
                className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                onClick={() => onDelete(row.original.ecOrderTriggerId)}
              >
                <div className="flex gap-2 items-center">
                  <DeleteIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="whitespace-nowrap text-red-600">
                    {t('setting.order-triggers:table.action.delete')}
                  </span>
                </div>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
    enableSorting: false,
  },
];

type OrderTriggerDataTableProps = {
  data: InternalOrderTriggerDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onEdit: (triggerId: number) => void;
  onDuplicate: (triggerId: number) => void;
  onDelete: (triggerId: number) => void;
};

const OrderTriggerDataTable: React.FC<OrderTriggerDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onEdit,
  onDuplicate,
  onDelete,
}) => {
  const { mutate: updateEnabled } = useUpdateOrderTriggerEnabled();

  const handleStatusToggle = useCallback(
    (triggerId: number, enabled: boolean) => {
      updateEnabled(
        { triggerId, params: { enabled } },
        {
          onSuccess: () => {
            toast.success(t('setting.order-triggers:status.update.success'));
          },
          onError: () => {
            toast.error(t('setting.order-triggers:status.update.error'));
          },
        },
      );
    },
    [updateEnabled],
  );

  const columns = useMemo(
    () => createOrderTriggerColumns(handleStatusToggle, onEdit, onDuplicate, onDelete),
    [handleStatusToggle, onEdit, onDuplicate, onDelete],
  );
  const edgeColumnWidthClass =
    '[&_th:first-child]:w-[128px] [&_th:first-child]:min-w-[128px] [&_th:first-child]:max-w-[128px] [&_th:first-child]:overflow-visible [&_td:first-child]:w-[128px] [&_td:first-child]:min-w-[128px] [&_td:first-child]:max-w-[128px] [&_td:first-child]:overflow-visible [&_th:last-child]:w-[56px] [&_th:last-child]:min-w-[56px] [&_th:last-child]:max-w-[56px] [&_td:last-child]:w-[56px] [&_td:last-child]:min-w-[56px] [&_td:last-child]:max-w-[56px]';

  return (
    <>
      <div className={edgeColumnWidthClass}>
        <OrderTriggerDataTableEl
          data={data}
          columns={columns}
          pageSize={DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
};

export default OrderTriggerDataTable;
