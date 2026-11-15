import {
  AddIcon,
  Badge,
  BoxCheckIcon,
  BoxDeleteIcon,
  Button,
  CheckIcon,
  Checkbox,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  DownloadIcon,
  EditIcon,
  NavigateNextIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
  WarningFilledIcon,
  toast,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { EcOrderShopMapType } from '.';
import { UI_COUNT_LIMIT } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import {
  getOrderStateDotColorWithWaitFlag,
  getOrderStateLabelWithWaitFlag,
  resolveWaitForConfirmForStateBadge,
} from '../../../../shared/parts/OrderStateBadge';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { useExportSettings } from '../../../settings/export/hooks';
import type { ECOrderDto } from '../../dtos/ec-order-dto';
import type { SearchOrdersConditionFormType } from '../../form/order-create-form';
import { useOrderCsvExport, useOrdersQuery } from '../../hooks';
import { canEditOrder } from '../../utils/orderEditability';

const OrderDataTableEl = (props: DataTableProps<ECOrderDto, unknown>) => <DataTable {...props} />;

const DEFAULT_ORDER_EXPORT_FORMAT_ID = '1';

type OrderExportSettingOption = {
  exportFormatID: string;
  exportFormatName: string;
  characterEncoding?: string;
};

const createOrderColumns = (
  onDeleteOrder: (ecOrderMap: EcOrderShopMapType) => void,
): ColumnDef<ECOrderDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => {
      const rows = table.getRowModel().rows;
      const selectableRows = rows.filter((row) =>
        canEditOrder(row.original.orderStateCode, row.original.custOrderStateCode),
      );
      const selectableSelectedCount = selectableRows.filter((row) => row.getIsSelected()).length;
      const allSelectableSelected =
        selectableRows.length > 0 && selectableSelectedCount === selectableRows.length;
      const someSelectableSelected = selectableSelectedCount > 0;
      return (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={allSelectableSelected}
            indeterminate={someSelectableSelected && !allSelectableSelected}
            onCheckedChange={(value) => {
              const checked = !!value;
              for (const row of rows) {
                const selectable = canEditOrder(
                  row.original.orderStateCode,
                  row.original.custOrderStateCode,
                );
                row.toggleSelected(selectable ? checked : false);
              }
            }}
            aria-label={t('order.list:table.selectAll')}
          />
          <div aria-hidden className="w-2.5 h-2.5 rounded-full bg-gray-300" />
        </div>
      );
    },
    cell: ({ row }) => {
      const disabled = !canEditOrder(row.original.orderStateCode, row.original.custOrderStateCode);
      const waitForConfirm = resolveWaitForConfirmForStateBadge({
        waitForConfirmFlag: row.original.waitForConfirmFlag,
        waitForConfirmReason: row.original.waitForConfirmReason,
      });
      return (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={row.getIsSelected()}
            disabled={disabled}
            onCheckedChange={(value) => {
              if (!disabled) row.toggleSelected(!!value);
            }}
            aria-label={t('order.list:table.selectRow')}
          />
          <Badge className="flex items-center gap-1.5 px-2 rounded-full whitespace-nowrap">
            <span
              className={`h-2.5 w-2.5 rounded-full ${getOrderStateDotColorWithWaitFlag(
                row.original.orderStateCode,
                waitForConfirm,
                row.original.custOrderStateCode,
              )}`}
            />
            <span>
              {getOrderStateLabelWithWaitFlag(
                row.original.orderStateCode,
                waitForConfirm,
                row.original.custOrderStateCode,
              )}
            </span>
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: 'transporterCode',
    header: t('order.list:table.header.transporterCode'),
    cell: ({ row }) => (
      <div className="text-base min-w-24">{row.original.transporterName || '-'}</div>
    ),
  },
  {
    accessorKey: 'dateOrder',
    header: t('order.list:table.header.dateOrder'),
    cell: ({ row }) => <div className="text-base min-w-24">{row.original.dateOrder || '-'}</div>,
  },
  {
    accessorKey: 'dateUpdateForShipping',
    header: t('order.list:table.header.dateUpdateForShipping'),
    cell: ({ row }) => {
      const value = row.original.dateUpdateForShipping;
      if (!value) return <div className="text-base min-w-28">-</div>;
      // "YYYY-MM-DD HH:mm:ss" → "YYYY-MM-DD HH:mm"
      const match = value.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}:\d{2})/);
      return <div className="text-base min-w-28">{match ? `${match[1]} ${match[2]}` : value}</div>;
    },
  },
  {
    accessorKey: 'orderNo',
    header: t('order.list:table.header.orderNo'),
    cell: ({ row }) => (
      <div className="space-y-1 text-base">
        <Link
          className=" text-primary hover:underline"
          to={PageDef[PageEnum.ORDER_UPDATE].path}
          params={{ orderNo: row.original.orderNo, custShopCode: row.original.custShopCode }}
        >
          {row.original.orderNo}
        </Link>
        {row.original.mallOrderNo && (
          <div className="flex items-center gap-1">
            <div className="bg-gray-100 px-1.5 py-0.5 rounded  text-gray-600">
              <span>ID</span>
            </div>
            <span className=" text-gray-600">{row.original.mallOrderNo}</span>
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'shipId',
    header: t('order.list:table.header.shipId'),
    cell: ({ row }) => <div className="text-base">{row.original.shipId || '-'}</div>,
  },
  {
    accessorKey: 'custShopName',
    header: t('order.list:table.header.custShopName'),
    cell: ({ row }) => (
      <div className="text-base min-w-28">
        <div>{row.original.custShopName || '-'}</div>
        <div className="flex items-center gap-1.5">
          {row.original.ecSiteCode && getECMallBadge(row.original.ecSiteCode)}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'shippingName',
    header: t('order.list:table.header.shippingName'),
    cell: ({ row }) => (
      <div className="min-w-80 text-base">
        <div className="font-medium">{row.original.shippingName}</div>
        <div className="text-gray-800 mt-1">
          {row.original.isAddressError && (
            <WarningFilledIcon
              className="inline-block align-text-bottom text-red-600 mr-0.5"
              size={16}
            />
          )}
          {row.original.shippingZipCode && `Postal Code${row.original.shippingZipCode} `}
          {row.original.shippingPrefName}
          {row.original.shippingAddress1}
          {row.original.shippingAddress2}
          {row.original.shippingAddress3}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'dateDesiredDelivery',
    header: t('order.list:table.header.dateDesiredDelivery'),
    cell: ({ row }) => <div className="text-base">{row.original.dateDesiredDelivery || '-'}</div>,
  },
  {
    accessorKey: 'orderItems',
    header: t('order.list:table.header.orderItems'),
    cell: ({ row }) => (
      <div className="min-w-40">
        <ItemImageList item={row.original} />
      </div>
    ),
  },
  {
    accessorKey: 'qtyTotal',
    header: t('order.list:table.header.qtyTotal'),
    cell: ({ row }) => <div className="text-base">{row.original.qtyTotal || 0}  units</div>,
  },
  {
    accessorKey: 'amtPaymentTotal',
    header: t('order.list:table.header.amtPaymentTotal'),
    cell: ({ row }) => (
      <div className="text-base">
        {row.original.amtPaymentTotal ? (
          <>{CurrencyUtil.format(row.original.amtPaymentTotal)}</>
        ) : (
          '-'
        )}
      </div>
    ),
  },
  {
    accessorKey: 'bundleNo',
    header: t('order.list:table.header.bundleNo'),
    cell: ({ row }) => <div className="text-base">{row.original.bundleNo || '-'}</div>,
  },
  {
    accessorKey: 'siteName',
    header: t('order.list:table.header.siteName'),
    cell: ({ row }) => <div className="text-base min-w-24">{row.original.siteName || '-'}</div>,
  },
  {
    accessorKey: 'paymentMethodName',
    header: t('order.list:table.header.paymentMethod'),
    cell: ({ row }) => <div className="text-base">{row.original.paymentMethodName || '-'}</div>,
  },
  {
    accessorKey: 'waitForConfirmReason',
    header: t('order.list:table.header.waitForConfirmReason'),
    cell: ({ row }) => (
      <div className="min-w-80 text-base">
        {row.original.waitForConfirmReason ? (
          <span>{row.original.waitForConfirmReason}</span>
        ) : (
          <span>-</span>
        )}
      </div>
    ),
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: '',
    cell: ({ row }) => {
      const canDelete = canEditOrder(row.original.orderStateCode, row.original.custOrderStateCode);
      return (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="p-1 hover:bg-gray-100 rounded-full">
              <ViewMoreVerticalIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="p-1 w-24">
            <div className="space-y-1">
              <Button variant="ghost" asChild className="py-1.5 hover:bg-gray-100 rounded">
                <Link
                  to={PageDef[PageEnum.ORDER_UPDATE].path}
                  params={{
                    orderNo: row.original.orderNo,
                    custShopCode: row.original.custShopCode,
                  }}
                  preload={false}
                >
                  <EditIcon />
                  <span className="ml-2">{t('item.list:table.action.update')}</span>
                </Link>
              </Button>
            </div>
            <div className="space-y-1">
              <Button
                variant="ghost"
                className="py-1.5 hover:bg-red-50 text-red-600 rounded hover:text-red-600"
                disabled={!canDelete}
                onClick={() => {
                  if (!canDelete) return;
                  const ecOrderMap: EcOrderShopMapType = {
                    orderNo: row.original.orderNo,
                    custShopCode: row.original.custShopCode,
                  };
                  onDeleteOrder(ecOrderMap);
                }}
              >
                <DeleteIcon />
                <span className="ml-2">{t('item.list:table.action.delete')}</span>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      );
    },
  },
];

type OrderDataTableProps = {
  searchCondition: SearchOrdersConditionFormType;
  setSelectedEcOrders: (ecOrderMaps: EcOrderShopMapType[]) => void;
  selectedEcOrders: EcOrderShopMapType[];
  onBulkDelete: () => void;
  onDeleteOrder: (ecOrderMap: EcOrderShopMapType) => void;
  onUpdatePending: (operationType: 'resolvePending' | 'waiteForConfirm') => void;
};

const OrderDataTable: React.FC<OrderDataTableProps> = ({
  searchCondition,
  setSelectedEcOrders,
  selectedEcOrders,
  onBulkDelete,
  onDeleteOrder,
  onUpdatePending,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();

  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [searchCondition, currentPage],
  );

  const { data, isLoading, isFetching } = useOrdersQuery(apiSearchCondition);

  const { exportOrders, isExporting } = useOrderCsvExport();
  const { data: exportSettingsData, isFetched: isExportSettingsFetched } = useExportSettings();
  const exportSettings = exportSettingsData?.exportSettings;

  const orderExportSettings = useMemo(
    () => exportSettings?.filter((setting) => setting.exportFormatType === 'Order') ?? [],
    [exportSettings],
  );
  const orderExportSettingOptions = useMemo<OrderExportSettingOption[]>(
    () => [
      {
        exportFormatID: DEFAULT_ORDER_EXPORT_FORMAT_ID,
        exportFormatName: t('order.list:table.toolbar.export.defaultFormat'),
      },
      ...orderExportSettings.map((setting) => ({
        exportFormatID: setting.exportFormatID,
        exportFormatName: setting.exportFormatName,
        characterEncoding: setting.characterEncoding,
      })),
    ],
    [orderExportSettings],
  );
  const [selectedExportSettingId, setSelectedExportSettingId] = useState<string | null>(null);
  const selectedExportSetting = useMemo(
    () =>
      orderExportSettingOptions.find(
        (setting) => setting.exportFormatID === selectedExportSettingId,
      ) ?? null,
    [orderExportSettingOptions, selectedExportSettingId],
  );

  useEffect(() => {
    if (
      !orderExportSettingOptions.some(
        (setting) => setting.exportFormatID === selectedExportSettingId,
      )
    ) {
      setSelectedExportSettingId(orderExportSettingOptions[0]?.exportFormatID ?? null);
    }
  }, [orderExportSettingOptions, selectedExportSettingId]);

  const ecOrders = data?.ecOrders || [];
  const totalCount = data?.totalCount || 0;
  const orderColumns = useMemo(() => createOrderColumns(onDeleteOrder), [onDeleteOrder]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSelectExportSetting = (setting: OrderExportSettingOption) => {
    if (isExporting) {
      return;
    }
    setSelectedExportSettingId(setting.exportFormatID);
  };

  const ecOrderByRowId = useMemo(
    () => new Map(ecOrders.map((o) => [`${o.custShopCode}\x1f${o.orderNo}`, o])),
    [ecOrders],
  );

  const handleRowSelectionChange = useCallback(
    (selectedRows: Record<string, boolean>) => {
      const selectedEcOrderMaps: EcOrderShopMapType[] = Object.keys(selectedRows)
        .filter((key) => selectedRows[key])
        .map((rowId) => ecOrderByRowId.get(rowId))
        .filter(
          (order): order is ECOrderDto =>
            !!order && canEditOrder(order.orderStateCode, order.custOrderStateCode),
        )
        .map((order) => ({ orderNo: order.orderNo, custShopCode: order.custShopCode }));
      setSelectedEcOrders(selectedEcOrderMaps);
    },
    [ecOrderByRowId, setSelectedEcOrders],
  );

  const isExportDisabled =
    isExporting || !selectedExportSettingId || orderExportSettingOptions.length === 0;
  const exportDropdownMenu = (
    <div className="w-64">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="text-sm font-medium text-gray-900">
          {t('order.list:table.toolbar.export.menuTitle')}
        </div>
        <NavigateNextIcon className="h-4 w-4 text-gray-500" />
      </div>
      <div className="px-4 pt-3 pb-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
        {t('order.list:table.toolbar.export.formatLabel')}
      </div>
      {orderExportSettingOptions.length > 0 ? (
        <div className="py-1">
          {orderExportSettingOptions.map((setting) => {
            const isSelected = setting.exportFormatID === selectedExportSettingId;
            return (
              <button
                key={setting.exportFormatID}
                type="button"
                className={`flex w-full items-center justify-between px-4 py-2 text-sm text-gray-900 hover:bg-gray-100 ${
                  isSelected ? 'font-medium text-primary' : ''
                } ${isExportDisabled ? 'cursor-not-allowed opacity-60' : ''}`}
                onClick={() => handleSelectExportSetting(setting)}
                disabled={isExportDisabled}
              >
                <span className="truncate">{setting.exportFormatName}</span>
                {isSelected && <CheckIcon className="h-4 w-4" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="px-4 pb-4 text-sm text-gray-500">
          {t('order.list:table.toolbar.export.empty')}
        </div>
      )}
    </div>
  );

  const handleExportOrders = () => {
    if (!selectedExportSettingId || orderExportSettingOptions.length === 0) {
      toast.error(t('order.list:table.toolbar.export.error'));
      return;
    }
    const { limit: _limit, offset: _offset, ...filters } = searchCondition;
    exportOrders(
      {
        exportFormatId: selectedExportSettingId,
        ...filters,
      },
      {
        encodingHint: selectedExportSetting?.characterEncoding,
        formatName: selectedExportSetting?.exportFormatName,
        onSuccess: () => {
          toast.success(t('order.list:table.toolbar.export.success'));
        },
        onError: () => {
          toast.error(t('order.list:table.toolbar.export.error'));
        },
      },
    );
  };

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <OrderDataTableEl
          data={ecOrders}
          columns={orderColumns}
          getRowId={(row: ECOrderDto) => `${row.custShopCode}\x1f${row.orderNo}`}
          pageSize={DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          toolbarContent={
            <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                {selectedEcOrders.length > 0 ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUpdatePending('resolvePending')}
                      className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-600 max-md:w-full"
                    >
                      <BoxCheckIcon className="mr-2 h-4 w-4 shrink-0" />
                      {t('order.list:table.toolbar.resolvePending.button')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUpdatePending('waiteForConfirm')}
                      className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600 max-md:w-full"
                    >
                      <BoxDeleteIcon className="mr-2 h-4 w-4 shrink-0" />
                      {t('order.list:table.toolbar.waiteForConfirm.button')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onBulkDelete}
                      className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600 max-md:w-full"
                    >
                      <DeleteIcon className="mr-2 h-4 w-4 shrink-0" />
                      {t('order.list:table.toolbar.bulkDelete.button')}
                    </Button>
                    <div className="text-base text-gray-600">
                      {t('order.list:table.toolbar.selected', {
                        selected: selectedEcOrders.length,
                      })}
                    </div>
                  </>
                ) : (
                  <div className="text-base text-gray-600">
                    {t('order.list:table.toolbar.totalCount', { total: totalCount })}
                    {totalCount >= UI_COUNT_LIMIT && (
                      <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 max-md:w-full">
                <Button size="sm" asChild className="max-md:flex-1 max-md:min-w-0">
                  <Link to={PageDef[PageEnum.ORDER_CREATE].path} preload={false}>
                    <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">{t('order.list:table.toolbar.create')}</span>
                  </Link>
                </Button>
                {isExportSettingsFetched && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isExportDisabled}
                    onClick={handleExportOrders}
                    dropdownMenu={exportDropdownMenu}
                    className="max-md:flex-1 max-md:min-w-0"
                  >
                    <DownloadIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {isExporting
                        ? t('order.list:table.toolbar.export.exporting')
                        : t('order.list:table.toolbar.export.export')}
                    </span>
                  </Button>
                )}
              </div>
            </div>
          }
          onRowSelectionChange={handleRowSelectionChange}
        />
      )}
    </>
  );
};

export default OrderDataTable;
