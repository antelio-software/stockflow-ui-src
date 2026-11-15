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
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FOREIGN_TRANSPORTER_CODE,
  ORDER_STATE_CODE_FOR_SEARCH,
  ORDER_TRANSPORTER_CODE,
  SHIP_TRANSPORTER_CODE,
  UI_COUNT_LIMIT,
} from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import {
  getOrderStateDotColorWithWaitFlag,
  getOrderStateLabelWithWaitFlag,
  resolveWaitForConfirmForStateBadge,
} from '../../../../shared/parts/OrderStateBadge';
import { DateUtil } from '../../../../utils/dateUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import { useExportSettings } from '../../../settings/export/hooks';
import type { InternalDeliveryInstructionRowDto } from '../../api';
import { useDeliveryCsvExport, useDeliveryInstructionsQuery } from '../../hooks';
import type { DeliveryInstructionSelection, SearchDeliveryInstructionFormType } from './types';

const DeliveryInstructionDataTableEl = (
  props: DataTableProps<InternalDeliveryInstructionRowDto, unknown>,
) => <DataTable {...props} />;

const DEFAULT_DELIVERY_EXPORT_FORMAT_ID = '1';

type DeliveryExportSettingOption = {
  exportFormatID: string;
  exportFormatName: string;
  characterEncoding?: string;
};

const isCheckboxDisabledForDeliveryStatus = (deliveryStatus?: string) => {
  const orderStateCode = Number.parseInt(deliveryStatus ?? '', 10);
  if (!Number.isFinite(orderStateCode)) {
    return true;
  }
  return orderStateCode >= 400;
};

const transporterCodeLabelKeyMap: Record<string, string> = Object.entries({
  ...ORDER_TRANSPORTER_CODE,
  ...SHIP_TRANSPORTER_CODE,
  ...FOREIGN_TRANSPORTER_CODE,
}).reduce<Record<string, string>>((acc, [key, value]) => {
  acc[value] = StringUtil.snakeToCamelCase(key.toLowerCase());
  return acc;
}, {});

const formatDate = (dateString?: string) => {
  if (!dateString) return t('delivery.list:table.cell.empty');
  return dateString;
};

const formatDateTime = (dateString?: string) => {
  if (!dateString) return t('delivery.list:table.cell.empty');
  const parsed = DateUtil.parseYYYYMMDDToDate(dateString);
  if (parsed) {
    return DateUtil.formatDateToYYYYMMDD(parsed);
  }
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? dateString : DateUtil.formatDateTime('en-US', date);
};

const resolveTransporterName = (code?: string, name?: string) => {
  if (name && name.length > 0) {
    return name;
  }
  if (!code) {
    return t('delivery.list:table.cell.empty');
  }
  const translationKey = transporterCodeLabelKeyMap[code];
  if (!translationKey) {
    return code;
  }
  const translated = t(`common:transporterCode.${translationKey}`);
  return translated ?? code;
};

const createColumns = (
  handleDelete: (orderNo: string, custShopCode: string) => void,
): ColumnDef<InternalDeliveryInstructionRowDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => {
      const rows = table.getRowModel().rows;
      const selectableRows = rows.filter(
        (row) => !isCheckboxDisabledForDeliveryStatus(row.original.deliveryStatus),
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
              for (const row of selectableRows) {
                row.toggleSelected(checked);
              }
            }}
            aria-label={t('delivery.list:table.selectAll')}
          />
          <span
            aria-hidden
            className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100"
          />
        </div>
      );
    },
    cell: ({ row }) => {
      const disabled = isCheckboxDisabledForDeliveryStatus(row.original.deliveryStatus);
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
            aria-label={t('delivery.list:table.selectRow')}
          />
          {
}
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
    accessorKey: 'transporterCode',
    header: t('delivery.list:table.header.transporter'),
    cell: ({ row }) => (
      <div className="min-w-40 text-base">
        {resolveTransporterName(
          row.original.transporterCode || undefined,
          row.original.transporterName || undefined,
        )}
      </div>
    ),
  },
  {
    accessorKey: 'dateOrder',
    header: t('delivery.list:table.header.dateOrder'),
    cell: ({ row }) => (
      <div className="min-w-24 text-base">{formatDate(row.original.dateOrder || undefined)}</div>
    ),
  },
  {
    accessorKey: 'dateUpdateForShipping',
    header: t('delivery.list:table.header.dateUpdateForShipping'),
    cell: ({ row }) => (
      <div className="min-w-24 text-base">
        {formatDateTime(row.original.dateUpdateForShipping || undefined)}
      </div>
    ),
  },
  {
    accessorKey: 'orderNo',
    header: t('delivery.list:table.header.orderNo'),
    cell: ({ row }) => (
      <Link
        className="text-primary hover:underline text-base"
        to={PageDef[PageEnum.DELIVERY_UPDATE].path}
        params={{ orderNo: row.original.orderNo, custShopCode: row.original.custShopCode }}
      >
        {row.original.orderNo}
      </Link>
    ),
  },
  {
    accessorKey: 'dateScheShip',
    header: t('delivery.list:table.header.dateScheShip'),
    cell: ({ row }) => (
      <div className="min-w-24 text-base">{formatDate(row.original.dateScheShip || undefined)}</div>
    ),
  },
  {
    accessorKey: 'shipId',
    header: t('delivery.list:table.header.shipId'),
    cell: ({ row }) => (
      <div className="text-base">{row.original.shipId ?? t('delivery.list:table.cell.empty')}</div>
    ),
  },
  {
    accessorKey: 'shippingName',
    header: t('delivery.list:table.header.destination'),
    cell: ({ row }) => (
      <div className="min-w-80 text-base">
        <div className="font-medium">
          {row.original.shippingName ?? t('delivery.list:table.cell.empty')}
        </div>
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
    header: t('delivery.list:table.header.dateDesiredDelivery'),
    cell: ({ row }) => (
      <div className="text-base">{formatDate(row.original.dateDesiredDelivery || undefined)}</div>
    ),
  },
  {
    accessorKey: 'setItems',
    header: t('delivery.list:table.header.products'),
    cell: ({ row }) => (
      <div className="min-w-40">
        <ItemImageList item={row.original} />
      </div>
    ),
  },
  {
    accessorKey: 'qtyTotal',
    header: t('delivery.list:table.header.qtyTotal'),
    cell: ({ row }) => {
      const qty = row.original.qtyTotal;
      if (qty === undefined || qty === null) {
        return <div className="text-base">{t('delivery.list:table.cell.empty')}</div>;
      }
      return (
        <div className="text-base">
          {qty} {t('delivery.list:table.cell.quantityUnit')}
        </div>
      );
    },
  },
  {
    accessorKey: 'siteName',
    header: t('delivery.list:table.header.siteName'),
    cell: ({ row }) => (
      <div className="min-w-24 text-base">
        {row.original.siteName ?? t('delivery.list:table.cell.empty')}
      </div>
    ),
  },
  {
    accessorKey: 'waitForConfirmReason',
    header: t('delivery.list:table.header.waitForConfirmReason'),
    cell: ({ row }) => (
      <div className="min-w-40 text-base">
        {row.original.waitForConfirmReason && row.original.waitForConfirmReason.length > 0
          ? row.original.waitForConfirmReason
          : t('delivery.list:table.cell.empty')}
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
    cell: ({ row }) => (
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
                to={PageDef[PageEnum.DELIVERY_UPDATE].path}
                params={{ orderNo: row.original.orderNo, custShopCode: row.original.custShopCode }}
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
              onClick={() => {
                if (row.original.deliveryStatus !== ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP) {
                  handleDelete(row.original.orderNo, row.original.custShopCode);
                }
              }}
              disabled={row.original.deliveryStatus === ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP}
            >
              <DeleteIcon className="h-4 w-4 mr-2" />
              {t('delivery.list:table.action.delete')}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    ),
    enableSorting: false,
  },
];

interface DeliveryInstructionDataTableProps {
  searchCondition: SearchDeliveryInstructionFormType;
  setSelectedInstructions: (selection: DeliveryInstructionSelection[]) => void;
  selectedInstructions: DeliveryInstructionSelection[];
  onBulkDelete: (selected: DeliveryInstructionSelection[]) => void;
  onBulkClearWaitForConfirm: (selected: DeliveryInstructionSelection[]) => void;
  onBulkSetWaitForConfirm: (selected: DeliveryInstructionSelection[]) => void;
  onDeleteInstruction: (orderNo: string, custShopCode: string) => void;
  isDeleting?: boolean;
  isSettingWaitForConfirm?: boolean;
}

const DeliveryInstructionDataTable: React.FC<DeliveryInstructionDataTableProps> = ({
  searchCondition,
  setSelectedInstructions,
  selectedInstructions,
  onBulkDelete,
  onBulkClearWaitForConfirm,
  onBulkSetWaitForConfirm,
  onDeleteInstruction,
  isDeleting = false,
  isSettingWaitForConfirm = false,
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

  const { data, isLoading, isFetching } = useDeliveryInstructionsQuery(apiSearchCondition);
  const deliveries = data?.deliveries ?? [];
  const totalCount = data?.totalCount ?? 0;

  const { data: exportSettingsData, isFetched: isExportSettingsFetched } = useExportSettings();
  const deliveryExportSettings = useMemo(
    () =>
      exportSettingsData?.exportSettings.filter(
        (setting) => setting.exportFormatType === 'Order',
      ) ?? [],
    [exportSettingsData],
  );
  const deliveryExportSettingOptions = useMemo<DeliveryExportSettingOption[]>(
    () => [
      {
        exportFormatID: DEFAULT_DELIVERY_EXPORT_FORMAT_ID,
        exportFormatName: t('delivery.list:table.toolbar.export.defaultFormat'),
      },
      ...deliveryExportSettings.map((setting) => ({
        exportFormatID: setting.exportFormatID,
        exportFormatName: setting.exportFormatName,
        characterEncoding: setting.characterEncoding,
      })),
    ],
    [deliveryExportSettings],
  );
  const [selectedExportSettingId, setSelectedExportSettingId] = useState<string | null>(null);
  const selectedExportSetting = useMemo(
    () =>
      deliveryExportSettingOptions.find(
        (setting) => setting.exportFormatID === selectedExportSettingId,
      ) ?? null,
    [deliveryExportSettingOptions, selectedExportSettingId],
  );
  const { exportDeliveryInstructions, isExportingDeliveryInstructions } = useDeliveryCsvExport();

  useEffect(() => {
    if (
      !deliveryExportSettingOptions.some(
        (setting) => setting.exportFormatID === selectedExportSettingId,
      )
    ) {
      setSelectedExportSettingId(deliveryExportSettingOptions[0]?.exportFormatID ?? null);
    }
  }, [deliveryExportSettingOptions, selectedExportSettingId]);

  const columns = useMemo(() => createColumns(onDeleteInstruction), [onDeleteInstruction]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSelectedInstructions([]);
  };

  const deliveryRowById = useMemo(
    () => new Map(deliveries.map((row) => [`${row.custShopCode}\x1f${row.orderNo}`, row])),
    [deliveries],
  );

  const handleRowSelectionChange = useCallback(
    (selected: Record<string, boolean>) => {
      const keys = Object.keys(selected).filter((key) => selected[key]);
      const selectedRows = keys
        .map((rowId) => deliveryRowById.get(rowId))
        .filter((row): row is InternalDeliveryInstructionRowDto => row !== undefined)
        .map((row) => ({
          orderNo: row.orderNo,
          custShopCode: row.custShopCode,
        }));
      setSelectedInstructions(selectedRows);
    },
    [deliveryRowById, setSelectedInstructions],
  );

  const handleSelectExportSetting = (setting: DeliveryExportSettingOption) => {
    if (isExportingDeliveryInstructions) {
      return;
    }
    setSelectedExportSettingId(setting.exportFormatID);
  };

  const handleExportDeliveryInstructions = () => {
    if (!selectedExportSettingId || deliveryExportSettingOptions.length === 0) {
      toast.error(t('delivery.list:table.toolbar.export.error'));
      return;
    }
    const { limit: _limit, offset: _offset, ...filters } = searchCondition;
    exportDeliveryInstructions(
      {
        exportFormatId: selectedExportSettingId,
        ...filters,
      },
      {
        encodingHint: selectedExportSetting?.characterEncoding,
        formatName: selectedExportSetting?.exportFormatName,
        onSuccess: () => {
          toast.success(t('delivery.list:table.toolbar.export.success'));
        },
        onError: () => {
          toast.error(t('delivery.list:table.toolbar.export.error'));
        },
      },
    );
  };

  const isExportDisabled =
    isExportingDeliveryInstructions ||
    deliveryExportSettingOptions.length === 0 ||
    deliveries.length === 0;
  const exportDropdownMenu = (
    <div className="w-64">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="text-sm font-medium text-gray-900">
          {t('delivery.list:table.toolbar.export.menuTitle')}
        </div>
        <NavigateNextIcon className="h-4 w-4 text-gray-500" />
      </div>
      <div className="px-4 pt-3 pb-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
        {t('delivery.list:table.toolbar.export.formatLabel')}
      </div>
      {deliveryExportSettingOptions.length > 0 ? (
        <div className="py-1">
          {deliveryExportSettingOptions.map((setting) => {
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
          {t('delivery.list:table.toolbar.export.empty')}
        </div>
      )}
    </div>
  );

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <DeliveryInstructionDataTableEl
          data={deliveries}
          columns={columns}
          getRowId={(row: InternalDeliveryInstructionRowDto) =>
            `${row.custShopCode}\x1f${row.orderNo}`
          }
          pageSize={DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          onRowSelectionChange={handleRowSelectionChange}
          toolbarContent={
            <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
              {selectedInstructions.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 max-md:w-full">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-600 max-md:w-full"
                    onClick={() => onBulkClearWaitForConfirm(selectedInstructions)}
                    disabled={isDeleting || isSettingWaitForConfirm}
                  >
                    <BoxCheckIcon className="mr-2 h-4 w-4" />
                    {t('delivery.list:table.toolbar.bulkClearWaitForConfirm')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600 max-md:w-full"
                    onClick={() => onBulkSetWaitForConfirm(selectedInstructions)}
                    disabled={isDeleting || isSettingWaitForConfirm}
                  >
                    <BoxDeleteIcon className="mr-2 h-4 w-4" />
                    {t('delivery.list:table.toolbar.bulkWaitForConfirm')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600 max-md:w-full"
                    onClick={() => onBulkDelete(selectedInstructions)}
                    disabled={isDeleting}
                  >
                    <DeleteIcon className="mr-2 h-4 w-4" />
                    {t('delivery.list:table.toolbar.bulkDelete')}
                  </Button>
                  <div className="text-base text-gray-600">
                    {t('delivery.list:table.toolbar.selected', {
                      count: selectedInstructions.length,
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-base text-gray-600">
                  {t('delivery.list:table.toolbar.totalCount', { total: totalCount })}
                  {totalCount >= UI_COUNT_LIMIT && (
                    <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
                  )}
                </div>
              )}
              <div className="flex items-center gap-2 max-md:w-full">
                <Button size="sm" asChild className="max-md:flex-1 max-md:min-w-0">
                  <Link to={PageDef[PageEnum.DELIVERY_CREATE].path} preload={false}>
                    <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">{t('delivery.list:table.toolbar.create')}</span>
                  </Link>
                </Button>
                {isExportSettingsFetched && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportDeliveryInstructions}
                    disabled={isExportDisabled}
                    className="max-md:flex-1 max-md:min-w-0"
                    dropdownMenu={exportDropdownMenu}
                  >
                    <DownloadIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {isExportingDeliveryInstructions
                        ? t('delivery.list:table.toolbar.export.exporting')
                        : t('delivery.list:table.toolbar.export.export')}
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

export default DeliveryInstructionDataTable;
