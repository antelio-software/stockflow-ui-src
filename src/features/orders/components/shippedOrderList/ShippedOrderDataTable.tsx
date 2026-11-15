import {
  Badge,
  Button,
  CheckIcon,
  Checkbox,
  DataTable,
  type DataTableProps,
  DownloadIcon,
  NavigateNextIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PropertyInvoiceIcon,
  ViewMoreVerticalIcon,
  toast,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FOREIGN_TRANSPORTER_CODE,
  ORDER_TRANSPORTER_CODE,
  SHIP_TRANSPORTER_CODE,
} from '../../../../shared/constants/const';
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
import { getErrorIdFromApiError, getErrorMessage } from '../../../../utils/axiosUtil';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import { useExportSettings } from '../../../settings/export/hooks';
import type { InternalShippedOrderRowDto } from '../../dtos/order-shipped-dto';
import {
  useShippedCsvExport,
  useShippedDelivSlipPdfDownload,
  useShippedOrdersQuery,
} from '../../hooks';
import type { SearchShippedOrdersFormType, ShippedOrderSelection } from './types';

const ShippedOrderDataTableEl = (props: DataTableProps<InternalShippedOrderRowDto, unknown>) => (
  <DataTable {...props} />
);

const DEFAULT_SHIPPED_EXPORT_FORMAT_ID = '1';

type ShippedExportSettingOption = {
  exportFormatID: string;
  exportFormatName: string;
  characterEncoding?: string;
};

const transporterCodeLabelKeyMap: Record<string, string> = Object.entries({
  ...ORDER_TRANSPORTER_CODE,
  ...SHIP_TRANSPORTER_CODE,
  ...FOREIGN_TRANSPORTER_CODE,
}).reduce<Record<string, string>>((acc, [key, value]) => {
  acc[value] = key;
  return acc;
}, {});

const resolveTransporterName = (code?: string, name?: string) => {
  if (name && name.length > 0) return name;
  if (!code) return t('order.shipped-list:table.cell.empty');
  const labelKey = transporterCodeLabelKeyMap[code];
  if (!labelKey) return code;
  const translationKey = StringUtil.snakeToCamelCase(labelKey.toLowerCase());
  return t(`common:transporterCode.${translationKey}`) ?? code;
};

const formatCurrency = (value?: number) => {
  if (value === undefined || value === null) {
    return t('order.shipped-list:table.cell.empty');
  }
  return CurrencyUtil.format(value);
};

const createColumns = (
  onDownloadDelivSlip: (custShopCode: string, orderNo: string) => void,
  isDownloadingDelivSlipPdf: boolean,
): ColumnDef<InternalShippedOrderRowDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => (
      <div className="flex items-center gap-2">
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label={t('order.shipped-list:table.selectAll')}
        />
        <span
          aria-hidden
          className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100"
        />
      </div>
    ),
    cell: ({ row }) => {
      const waitForConfirm = resolveWaitForConfirmForStateBadge({
        waitForConfirmFlag: row.original.waitForConfirmFlag,
        waitForConfirmReason: row.original.waitForConfirmReason,
      });
      return (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label={t('order.shipped-list:table.selectRow')}
          />
          <Badge className="flex items-center gap-1.5 px-2 rounded-full whitespace-nowrap">
            <span
              className={`h-2.5 w-2.5 rounded-full ${getOrderStateDotColorWithWaitFlag(
                row.original.deliveryStatus,
                waitForConfirm,
                row.original.custOrderStateCode,
              )}`}
            />
            <span>
              {getOrderStateLabelWithWaitFlag(
                row.original.deliveryStatus,
                waitForConfirm,
                row.original.custOrderStateCode,
              )}
            </span>
          </Badge>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'transporterName',
    header: t('order.shipped-list:table.header.transporter'),
    cell: ({ row }) => (
      <div className="min-w-24 text-base">
        {resolveTransporterName(
          row.original.transporterCode || undefined,
          row.original.transporterName || undefined,
        )}
      </div>
    ),
  },
  {
    accessorKey: 'dateOrder',
    header: t('order.shipped-list:table.header.dateOrder'),
    cell: ({ row }) => <div className="min-w-24 text-base">{row.original.dateOrder ?? '-'}</div>,
  },
  {
    accessorKey: 'dateShip',
    header: t('order.shipped-list:table.header.dateShip'),
    cell: ({ row }) => <div className="min-w-24 text-base">{row.original.dateShip ?? '-'}</div>,
  },
  {
    accessorKey: 'shipId',
    header: t('order.shipped-list:table.header.shipId'),
    cell: ({ row }) => (
      <Link
        className="text-primary hover:underline text-base"
        to={PageDef[PageEnum.ORDER_SHIPPED_DETAIL].path}
        params={{ custShopCode: row.original.custShopCode, orderNo: row.original.orderNo }}
        preload={false}
      >
        {StringUtil.truncateText(row.original.shipId)}
      </Link>
    ),
  },
  {
    accessorKey: 'transInvNo',
    header: t('order.shipped-list:table.header.transInvNo'),
    cell: ({ row }) => <div className="text-base">{row.original.transInvNo ?? '-'}</div>,
  },
  {
    accessorKey: 'orderNo',
    header: t('order.shipped-list:table.header.orderNo'),
    cell: ({ row }) => (
      <div className="text-base">
        <div>{row.original.orderNo ?? '-'}</div>
        <div className="text-gray-500">
          {row.original.mallOrderNo ?? t('order.shipped-list:table.cell.empty')}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'custShopName',
    header: t('order.shipped-list:table.header.custShop'),
    cell: ({ row }) => (
      <div className="min-w-32 text-base">
        <div>{row.original.custShopName ?? '-'}</div>
        {row.original.ecSiteCode && (
          <div className="flex items-center gap-1.5 mt-1">
            {getECMallBadge(row.original.ecSiteCode)}
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'shippingName',
    header: t('order.shipped-list:table.header.shipping'),
    cell: ({ row }) => (
      <div className="min-w-80 text-base">
        <div className="font-medium">
          {row.original.shippingName ?? t('order.shipped-list:table.cell.empty')}
        </div>
        <div className="text-gray-800 mt-1">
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
    accessorKey: 'bundleNo',
    header: t('order.shipped-list:table.header.bundleNo'),
    cell: ({ row }) => <div className="text-base">{row.original.bundleNo ?? '-'}</div>,
  },
  {
    accessorKey: 'salesPageURL',
    header: t('order.shipped-list:table.header.item'),
    cell: ({ row }) => (
      <div className="min-w-40">
        <ItemImageList
          item={{
            itemNo: row.original.orderNo,
            itemName: undefined,
            itemTypeCode: undefined,
            salesPageURL: row.original.salesPageURL,
            setItems: row.original.setItems ?? undefined,
          }}
        />
      </div>
    ),
  },
  {
    accessorKey: 'qtyTotal',
    header: t('order.shipped-list:table.header.qtyTotal'),
    cell: ({ row }) => (
      <div className="text-base">
        {row.original.qtyTotal != null
          ? t('order.shipped-list:table.cell.qtyWithUnit', {
              qty: row.original.qtyTotal,
            })
          : t('order.shipped-list:table.cell.empty')}
      </div>
    ),
  },
  {
    accessorKey: 'amtPaymentTotal',
    header: t('order.shipped-list:table.header.amtPaymentTotal'),
    cell: ({ row }) => (
      <div className="text-base">{formatCurrency(row.original.amtPaymentTotal || undefined)}</div>
    ),
  },
  {
    accessorKey: 'siteName',
    header: t('order.shipped-list:table.header.siteName'),
    cell: ({ row }) => <div className="min-w-24 text-base">{row.original.siteName ?? '-'}</div>,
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
        <PopoverContent className="p-1 w-auto min-w-[120px]" side="left" align="end">
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
              asChild
            >
              <Link
                to={PageDef[PageEnum.ORDER_SHIPPED_DETAIL].path}
                params={{ custShopCode: row.original.custShopCode, orderNo: row.original.orderNo }}
                preload={false}
              >
                <div className="flex gap-2 items-center">
                  <PropertyInvoiceIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="whitespace-nowrap">
                    {t('order.shipped-list:table.action.detail')}
                  </span>
                </div>
              </Link>
            </Button>
            <Button
              variant="ghost"
              className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
              onClick={() => onDownloadDelivSlip(row.original.custShopCode, row.original.orderNo)}
              disabled={isDownloadingDelivSlipPdf}
            >
              <div className="flex gap-2 items-center">
                <DownloadIcon className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">
                  {t('order.shipped-list:table.action.downloadDelivSlip')}
                </span>
              </div>
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
    enableSorting: false,
  },
];

interface ShippedOrderDataTableProps {
  searchCondition: SearchShippedOrdersFormType;
  selectedOrders: ShippedOrderSelection[];
  setSelectedOrders: (selection: ShippedOrderSelection[]) => void;
  onExport?: () => void;
  isExporting?: boolean;
}

const ShippedOrderDataTable: React.FC<ShippedOrderDataTableProps> = ({
  searchCondition,
  selectedOrders,
  setSelectedOrders,
}) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const { data: exportSettingsData, isFetched: isExportSettingsFetched } = useExportSettings();
  const shippedExportSettings = useMemo(
    () => exportSettingsData?.exportSettings?.filter((s) => s.exportFormatType === 'Order') ?? [],
    [exportSettingsData],
  );
  const shippedExportSettingOptions = useMemo<ShippedExportSettingOption[]>(
    () => [
      {
        exportFormatID: DEFAULT_SHIPPED_EXPORT_FORMAT_ID,
        exportFormatName: t('order.shipped-list:table.toolbar.exportMenu.defaultFormat'),
      },
      ...shippedExportSettings.map((setting) => ({
        exportFormatID: setting.exportFormatID,
        exportFormatName: setting.exportFormatName,
        characterEncoding: setting.characterEncoding,
      })),
    ],
    [shippedExportSettings],
  );
  const [selectedExportSettingId, setSelectedExportSettingId] = useState<string | null>(null);
  const selectedExportSetting = useMemo(
    () =>
      shippedExportSettingOptions.find((s) => s.exportFormatID === selectedExportSettingId) ?? null,
    [shippedExportSettingOptions, selectedExportSettingId],
  );
  useEffect(() => {
    if (!shippedExportSettingOptions.some((s) => s.exportFormatID === selectedExportSettingId)) {
      setSelectedExportSettingId(shippedExportSettingOptions[0]?.exportFormatID ?? null);
    }
  }, [shippedExportSettingOptions, selectedExportSettingId]);
  const { exportShipped, isExporting } = useShippedCsvExport();
  const { downloadDelivSlipPdf, isDownloadingDelivSlipPdf } = useShippedDelivSlipPdfDownload();

  const apiParams = useMemo(
    () => ({
      ...searchCondition,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [searchCondition, currentPage],
  );

  const { data, isLoading, isFetching } = useShippedOrdersQuery({
    ...apiParams,
    limit: apiParams.limit ?? DEFAULT_LIMIT,
    offset: apiParams.offset ?? 0,
  });
  const totalCount = data?.totalCount ?? 0;

  const handleDownloadDelivSlip = useCallback(
    (custShopCode: string, orderNo: string) => {
      toast.info(t('order.shipped-list:toast.delivSlipDownloading'));
      downloadDelivSlipPdf(
        { custShopCode, orderNo },
        {
          onSuccess: () => toast.success(t('order.shipped-list:toast.delivSlipDownloadSuccess')),
          onError: (error) => {
            const errorId = getErrorIdFromApiError(error);
            if (errorId === 'DELIV_SLIP_001') {
              toast.error(t('order.shipped-list:toast.delivSlipNotFound'));
              return;
            }

            toast.error(
              getErrorMessage(error, t('order.shipped-list:toast.delivSlipDownloadError')),
            );
          },
        },
      );
    },
    [downloadDelivSlipPdf],
  );

  const columns = useMemo(
    () => createColumns(handleDownloadDelivSlip, isDownloadingDelivSlipPdf),
    [handleDownloadDelivSlip, isDownloadingDelivSlipPdf],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedOrders([]);
  };

  const handleSelectExportSetting = (setting: ShippedExportSettingOption) => {
    if (isExporting) return;
    setSelectedExportSettingId(setting.exportFormatID);
  };

  const handleExportShipped = () => {
    if (!selectedExportSettingId || shippedExportSettingOptions.length === 0) {
      toast.error(t('order.shipped-list:table.toolbar.exportMenu.error'));
      return;
    }
    const { limit: _limit, offset: _offset, ...filters } = searchCondition;
    exportShipped(
      {
        exportFormatId: selectedExportSettingId,
        ...filters,
      },
      {
        encodingHint: selectedExportSetting?.characterEncoding,
        formatName: selectedExportSetting?.exportFormatName,
        onSuccess: () => toast.success(t('order.shipped-list:table.toolbar.exportMenu.success')),
        onError: () => toast.error(t('order.shipped-list:table.toolbar.exportMenu.error')),
      },
    );
  };

  const isExportDisabled =
    isExporting ||
    !selectedExportSettingId ||
    shippedExportSettingOptions.length === 0 ||
    totalCount === 0;
  const exportDropdownMenu = (
    <div className="w-64">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="text-sm font-medium text-gray-900">
          {t('order.shipped-list:table.toolbar.exportMenu.menuTitle')}
        </div>
        <NavigateNextIcon className="h-4 w-4 text-gray-500" />
      </div>
      <div className="px-4 pt-3 pb-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
        {t('order.shipped-list:table.toolbar.exportMenu.formatLabel')}
      </div>
      {shippedExportSettingOptions.length > 0 ? (
        <div className="py-1">
          {shippedExportSettingOptions.map((setting) => {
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
          {t('order.shipped-list:table.toolbar.exportMenu.empty')}
        </div>
      )}
    </div>
  );

  return (
    <>
      {isLoading || isFetching ? (
        <Loading />
      ) : (
        <ShippedOrderDataTableEl
          data={data?.deliveries || []}
          columns={columns}
          getRowId={(row: InternalShippedOrderRowDto) => `${row.custShopCode}\x1f${row.orderNo}`}
          pageSize={DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          toolbarContent={
            <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="text-base text-gray-600">
                {selectedOrders.length > 0
                  ? t('order.shipped-list:table.toolbar.selected', {
                      count: selectedOrders.length,
                    })
                  : t('order.shipped-list:table.toolbar.totalCount', { total: totalCount })}
              </div>
              <div className="flex items-center gap-2 max-md:w-full">
                {isExportSettingsFetched && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isExportDisabled}
                    onClick={handleExportShipped}
                    dropdownMenu={exportDropdownMenu}
                    className="max-md:flex-1 max-md:min-w-0"
                  >
                    <DownloadIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {isExporting
                        ? t('order.shipped-list:table.toolbar.exportMenu.exporting')
                        : t('order.shipped-list:table.toolbar.exportMenu.export')}
                    </span>
                  </Button>
                )}
              </div>
            </div>
          }
        />
      )}
    </>
  );
};

export default ShippedOrderDataTable;
