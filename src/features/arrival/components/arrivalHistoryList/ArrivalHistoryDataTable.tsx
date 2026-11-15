import {
  AddIcon,
  Badge,
  BarcodeIcon,
  Button,
  CheckIcon,
  DataTable,
  type DataTableProps,
  DownloadIcon,
  NavigateNextIcon,
  toast,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PO_STATE_CODE, UI_COUNT_LIMIT } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import { StringUtil } from '../../../../utils/stringUtil';
import { useExportSettings } from '../../../settings/export/hooks';
import type { ItemPOInboundDto } from '../../dtos/arrival-plan-dto';
import type { SearchArrivalHistoryConditionFormType } from '../../form';
import { useArrivalHistoryCsvExport, useArrivalHistoryQuery } from '../../hooks';

// Helper functions for arrival history status
const getArrivalStatusDotColor = (
  poStateCode: string | undefined,
  qtyPO: number,
  qtyPOOrigin: number,
): string => {
  if (poStateCode === PO_STATE_CODE.CANCELLED) {
    return 'bg-gray-400';
  }
  if (qtyPO === qtyPOOrigin) {
    return 'bg-emerald-500';
  }
  return 'bg-yellow-400';
};

const getArrivalStatusLabel = (
  poStateCode: string | undefined,
  qtyPO: number,
  qtyPOOrigin: number,
): string => {
  if (poStateCode === PO_STATE_CODE.CANCELLED) {
    return t('arrival.history:table.status.cancelled');
  }
  if (qtyPO === qtyPOOrigin) {
    return t('arrival.history:table.status.arrived');
  }
  return t('arrival.history:table.status.quantityDifference');
};

const ArrivalHistoryDataTableEl = (props: DataTableProps<ItemPOInboundDto, unknown>) => (
  <DataTable {...props} />
);

const DEFAULT_ARRIVAL_HISTORY_EXPORT_FORMAT_ID = '1';

type ArrivalHistoryExportSettingOption = {
  exportFormatID: string;
  exportFormatName: string;
  characterEncoding?: string;
};

const createArrivalHistoryColumns = (): ColumnDef<ItemPOInboundDto>[] => [
  {
    id: 'status',
    meta: {
      sticky: 'left',
    },
    header: () => (
      <div className="flex items-center justify-start">
        <span
          aria-hidden
          className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100"
        />
      </div>
    ),
    cell: ({ row }) => {
      const poStateCode = row.original.poStateCode;
      const qtyPO = row.original.qtyPO ?? 0;
      const qtyPOOrigin = row.original.qtyPOOrigin ?? 0;
      return (
        <div className="flex items-center">
          <Badge className="flex items-center gap-1.5 px-2 rounded-full whitespace-nowrap">
            <span
              className={`h-2.5 w-2.5 rounded-full ${getArrivalStatusDotColor(poStateCode, qtyPO, qtyPOOrigin)}`}
            />
            <span>{getArrivalStatusLabel(poStateCode, qtyPO, qtyPOOrigin)}</span>
          </Badge>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'itemPONo',
    header: t('arrival.history:table.header.itemPONo'),
    cell: ({ row }) => (
      <div className="flex flex-col gap-1 text-base">
        <Link
          to={PageDef[PageEnum.ARRIVALS_HISTORY_DETAIL].path}
          params={{ itemPONo: row.original.itemPONo }}
          className="font-medium text-primary hover:underline"
        >
          {row.original.itemPONo}
        </Link>
        {row.original.poStateCode === PO_STATE_CODE.CANCELLED && (
          <Badge className="w-fit rounded-full bg-gray-200 px-2 py-0.5 text-[11px] text-gray-700">
            {t('arrival.history:table.status.cancelled')}
          </Badge>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'dateDelivFinish',
    header: t('arrival.history:table.header.dateDelivFinish'),
    cell: ({ row }) => <div className="text-base">{row.original.dateDelivFinish}</div>,
  },
  {
    accessorKey: 'lotNo',
    header: t('arrival.history:table.header.lotNo'),
    cell: ({ row }) => <div className="text-base">{row.original.lotNo}</div>,
  },
  {
    accessorKey: 'item',
    header: t('arrival.history:table.header.item'),
    cell: ({ row }) => (
      <ItemImageList
        item={{
          salesPageURL: row.original.salesPageURL,
          itemName: row.original.itemName,
          itemNo: row.original.itemNo,
        }}
      />
    ),
  },
  {
    accessorKey: 'itemNo',
    header: t('arrival.history:table.header.itemNoGtinCode'),
    cell: ({ row }) => (
      <div className="text-base">
        <div>
          <Link
            to={PageDef[PageEnum.ITEMS].path}
            search={{ itemNo: row.original.itemNo }}
            className="text-primary hover:underline"
          >
            {StringUtil.truncateText(row.original.itemNo)}
          </Link>
        </div>
        <div className="flex gap-1.5 items-center text-gray-500 mt-1">
          <BarcodeIcon className="w-4 h-4" />
          <span title={row.original.gtinCode}>
            {StringUtil.truncateText(row.original.gtinCode)}
          </span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'itemName',
    header: t('arrival.history:table.header.itemName'),
    cell: ({ row }) => (
      <div className="text-base min-w-[320px]" title={row.original.itemName}>
        {StringUtil.truncateText(row.original.itemName)}
      </div>
    ),
  },
  {
    accessorKey: 'qty',
    header: t('arrival.history:table.header.qty'),
    cell: ({ row }) => {
      const actual = row.original.qtyPO ?? 0;
      const planned = row.original.qtyPOOrigin ?? 0;
      const ratio = planned > 0 ? Math.round((actual / planned) * 100) : 0;

      const barColor = ratio === 100 ? 'bg-emerald-500' : 'bg-[#e4c05c]';

      return (
        <div className="min-w-[160px]">
          <div className="flex items-baseline gap-2 text-base font-normal">
            <span>{actual.toLocaleString()} units</span>
            <span className="text-gray-500 text-base font-normal">/</span>
            <span className="text-gray-500 text-base font-normal">
              {planned.toLocaleString()} units
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-gray-100">
            <div
              className={`h-1.5 rounded-full transition-all duration-150 ${barColor}`}
              style={{ width: `${Math.min(100, ratio)}%` }}
            />
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'packingID',
    header: t('arrival.history:table.header.packingID'),
    cell: ({ row }) => <div className="text-base">{row.original.packingID || '-'}</div>,
  },
  {
    accessorKey: 'siteName',
    header: t('arrival.history:table.header.siteName'),
    cell: ({ row }) => <div className="text-base">{row.original.siteName || '-'}</div>,
  },
];

type ArrivalHistoryDataTableProps = {
  searchCondition: SearchArrivalHistoryConditionFormType;
};

const ArrivalHistoryDataTable: React.FC<ArrivalHistoryDataTableProps> = ({ searchCondition }) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const { data: exportSettingsData, isFetched: isExportSettingsFetched } = useExportSettings();
  const { exportArrivalHistory, isExportingArrivalHistory } = useArrivalHistoryCsvExport();

  const apiSearchCondition: SearchArrivalHistoryConditionFormType = useMemo(
    () => ({
      ...searchCondition,
      limit: searchCondition.limit ?? DEFAULT_LIMIT,
      offset: (currentPage - 1) * (searchCondition.limit ?? DEFAULT_LIMIT),
    }),
    [searchCondition, currentPage],
  );

  const { data, isLoading, isFetching } = useArrivalHistoryQuery(apiSearchCondition);

  const arrivals = data?.itemPOArrivals ?? [];
  const totalCount = data?.totalCount ?? 0;

  const totalQuantity = useMemo(
    () => arrivals.reduce((sum, item) => sum + (item.qtyPO ?? 0), 0),
    [arrivals],
  );

  const arrivalExportSettings = useMemo(
    () =>
      exportSettingsData?.exportSettings.filter(
        (setting) => setting.exportFormatType === 'ItemPO',
      ) ?? [],
    [exportSettingsData],
  );
  const arrivalExportSettingOptions = useMemo<ArrivalHistoryExportSettingOption[]>(
    () => [
      {
        exportFormatID: DEFAULT_ARRIVAL_HISTORY_EXPORT_FORMAT_ID,
        exportFormatName: t('arrival.history:table.toolbar.export.defaultFormat'),
      },
      ...arrivalExportSettings.map((setting) => ({
        exportFormatID: setting.exportFormatID,
        exportFormatName: setting.exportFormatName,
        characterEncoding: setting.characterEncoding,
      })),
    ],
    [arrivalExportSettings],
  );
  const [selectedExportFormatId, setSelectedExportFormatId] = useState<string | null>(null);
  const selectedExportFormat = useMemo(
    () =>
      arrivalExportSettingOptions.find(
        (setting) => setting.exportFormatID === selectedExportFormatId,
      ) ?? null,
    [arrivalExportSettingOptions, selectedExportFormatId],
  );

  useEffect(() => {
    if (
      !arrivalExportSettingOptions.some(
        (setting) => setting.exportFormatID === selectedExportFormatId,
      )
    ) {
      setSelectedExportFormatId(arrivalExportSettingOptions[0]?.exportFormatID ?? null);
    }
  }, [arrivalExportSettingOptions, selectedExportFormatId]);

  const arrivalHistoryColumns = useMemo(() => createArrivalHistoryColumns(), []);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSelectExportFormat = (setting: ArrivalHistoryExportSettingOption) => {
    if (isExportingArrivalHistory) {
      return;
    }
    setSelectedExportFormatId(setting.exportFormatID);
  };

  const handleExport = useCallback(() => {
    if (!selectedExportFormatId || arrivalExportSettingOptions.length === 0) {
      toast.error(t('arrival.history:table.toolbar.export.noFormat'));
      return;
    }
    const { limit: _limit, offset: _offset, ...filters } = searchCondition;
    exportArrivalHistory(
      {
        exportFormatId: selectedExportFormatId,
        ...filters,
      },
      {
        encodingHint: selectedExportFormat?.characterEncoding,
        formatName: selectedExportFormat?.exportFormatName,
        onSuccess: () => {
          toast.success(t('arrival.history:table.toolbar.export.success'));
        },
        onError: () => {
          toast.error(t('arrival.history:table.toolbar.export.error'));
        },
      },
    );
  }, [
    arrivalExportSettingOptions.length,
    exportArrivalHistory,
    searchCondition,
    selectedExportFormat?.characterEncoding,
    selectedExportFormat?.exportFormatName,
    selectedExportFormatId,
  ]);

  const isExportDisabled =
    isExportingArrivalHistory ||
    !selectedExportFormatId ||
    arrivalExportSettingOptions.length === 0;
  const exportDropdownMenu = (
    <div className="w-64">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="text-sm font-medium text-gray-900">
          {t('arrival.history:table.toolbar.export.menuTitle')}
        </div>
        <NavigateNextIcon className="h-4 w-4 text-gray-500" />
      </div>
      <div className="px-4 pt-3 pb-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
        {t('arrival.history:table.toolbar.export.formatLabel')}
      </div>
      {arrivalExportSettingOptions.length > 0 ? (
        <div className="py-1">
          {arrivalExportSettingOptions.map((setting) => {
            const isSelected = setting.exportFormatID === selectedExportFormatId;
            return (
              <button
                key={setting.exportFormatID}
                type="button"
                className={`flex w-full items-center justify-between px-4 py-2 text-sm text-gray-900 hover:bg-gray-100 ${
                  isSelected ? 'font-medium text-primary' : ''
                } ${isExportDisabled ? 'cursor-not-allowed opacity-60' : ''}`}
                onClick={() => handleSelectExportFormat(setting)}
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
          {t('arrival.history:table.toolbar.export.empty')}
        </div>
      )}
    </div>
  );

  return (
    <>
      {isFetching || isLoading ? (
        <Loading />
      ) : (
        <ArrivalHistoryDataTableEl
          data={arrivals}
          columns={arrivalHistoryColumns}
          pageSize={apiSearchCondition.limit ?? DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          rowClassName={(row) =>
            row.original.poStateCode === PO_STATE_CODE.CANCELLED
              ? 'bg-gray-100 [&>td]:bg-gray-100'
              : undefined
          }
          toolbarContent={
            <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2 text-base text-gray-600">
                {t('arrival.history:table.toolbar.summary', {
                  count: totalCount,
                  quantity: totalQuantity,
                })}
                {totalCount >= UI_COUNT_LIMIT && (
                  <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
                )}
              </div>
              <div className="flex items-center gap-2 max-md:w-full">
                <Button size="sm" asChild className="max-md:flex-1 max-md:min-w-0">
                  <Link to={PageDef[PageEnum.ARRIVALS_CREATE].path} preload={false}>
                    <AddIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">{t('arrival.plan:table.toolbar.create')}</span>
                  </Link>
                </Button>
                {isExportSettingsFetched && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={isExportDisabled}
                    dropdownMenu={exportDropdownMenu}
                    className="max-md:flex-1 max-md:min-w-0"
                  >
                    <DownloadIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {isExportingArrivalHistory
                        ? t('arrival.history:table.toolbar.export.exporting')
                        : t('arrival.history:table.toolbar.export.export')}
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

export default ArrivalHistoryDataTable;
