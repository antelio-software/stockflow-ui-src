import {
  AddIcon,
  Badge,
  BarcodeIcon,
  BoxPalletIcon,
  Button,
  CautionCircleFilledIcon,
  CheckIcon,
  Checkbox,
  ClipboardListIcon,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DownloadIcon,
  EditIcon,
  FileReportAddIcon,
  FileReportIcon,
  Input,
  NavigateDownwardIcon,
  NavigateNextIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
  toast,
} from '@acme/design-system';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ENABLE_FIELD_TO_WH_TASK_LABEL,
  PO_STATE_CODE,
  UI_COUNT_LIMIT,
} from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { ItemImageList } from '../../../../shared/parts/ItemImage';
import { getPOStateDotColor, getPOStateLabel } from '../../../../shared/parts/POStateBadge';
import { getErrorMessage } from '../../../../utils/axiosUtil';
import { StringUtil } from '../../../../utils/stringUtil';
import { useExportSettings } from '../../../settings/export/hooks';
import { arrivalApi } from '../../api';
import type { InternalItemLabelDto, ItemLabelPrintType } from '../../dtos/arrival-item-label-dto';
import type {
  InternalCancelPOLabelResponseDto,
  InternalGetPdfPOLabelMultiRequestDto,
  InternalGetPdfPOLabelSingleRequestDto,
  InternalPOLabelBoxDto,
} from '../../dtos/arrival-outer-label-dto';
import type {
  InternalGetArrivalPlansResponseDto,
  ItemPOPlanDto,
} from '../../dtos/arrival-plan-dto';
import { getEnableFieldsFromPlan } from '../../dtos/arrival-plan-update-dto';
import type { SearchArrivalPlansConditionFormType } from '../../form';
import {
  useArrivalPlanCsvExport,
  useArrivalPlanMutation,
  useArrivalPlansQuery,
  useCancelOuterLabel,
  useDownloadItemLabelPdf,
  useDownloadOuterLabelMultiPdf,
  useDownloadOuterLabelPdf,
} from '../../hooks';
import OuterLabelConfirmModal from './OuterLabelConfirmModal';
import OuterLabelCreateModal from './OuterLabelCreateModal';

const ArrivalPlanDataTableEl = (props: DataTableProps<ItemPOPlanDto, unknown>) => (
  <DataTable {...props} />
);

const DEFAULT_ARRIVAL_EXPORT_FORMAT_ID = '1';

type ArrivalExportSettingOption = {
  exportFormatID: string;
  exportFormatName: string;
  characterEncoding?: string;
};

const ITEM_LABEL_PRINT_TYPE_MAP: Record<'type24' | 'type40', ItemLabelPrintType> = {
  type24: '24',
  type40: '40',
};

const normalizeDateString = (value?: string | null): string | null => {
  if (!value) return null;
  return value.replace(/\//g, '-');
};

const buildOuterLabelSingleRequest = (
  plan: ItemPOPlanDto,
  boxes?: InternalPOLabelBoxDto[],
): InternalGetPdfPOLabelSingleRequestDto => {
  const enableFields = getEnableFieldsFromPlan(plan);
  const defaultBoxes =
    boxes ??
    (plan.qtyPOOrigin
      ? [
          {
            boxNo: 1,
            qtyPOOrigin: plan.qtyPOOrigin,
          },
        ]
      : undefined);

  return {
    itemPONo: plan.itemPONo,
    dateDelivPromise: normalizeDateString(plan.dateDelivPromise),
    itemNo: plan.itemNo,
    gtinCode: plan.gtinCode || null,
    packingID: plan.packingID ?? null,
    enableMixedSorting: enableFields.enableMixedSorting ?? false,
    enableBarcodeAttachment: enableFields.enableBarcodeAttachment ?? false,
    enableQuantityInspection: enableFields.enableQuantityInspection ?? false,
    enableBubbleWrap: enableFields.enableBubbleWrap ?? false,
    enableDoubleBubbleWrap: enableFields.enableDoubleBubbleWrap ?? false,
    enablePutInBag: enableFields.enablePutInBag ?? false,
    enableFlyerPrinting: enableFields.enableFlyerPrinting ?? false,
    enableAdvancePayment: enableFields.enableAdvancePayment ?? false,
    enableBtoBReturn: enableFields.enableBtoBReturn ?? false,
    enableSpecialIncidentalWork: enableFields.enableSpecialIncidentalWork ?? false,
    enableCheckExpirationDate: enableFields.enableCheckExpirationDate ?? false,
    enableRegisterItemSize: enableFields.enableRegisterItemSize ?? false,
    siteCode: null,
    supplierCode: null,
    boxes: defaultBoxes && defaultBoxes.length > 0 ? defaultBoxes : undefined,
  };
};

const buildOuterLabelMultiRequest = (
  plans: ItemPOPlanDto[],
): InternalGetPdfPOLabelMultiRequestDto => ({
  items: plans.map((plan) => {
    const enableFields = getEnableFieldsFromPlan(plan);
    return {
      itemPONo: plan.itemPONo,
      dateDelivPromise: normalizeDateString(plan.dateDelivPromise),
      itemNo: plan.itemNo,
      gtinCode: plan.gtinCode || null,
      qtyPOOrigin: plan.qtyPOOrigin,
      packingID: plan.packingID ?? null,
      enableMixedSorting: enableFields.enableMixedSorting ?? false,
      enableBarcodeAttachment: enableFields.enableBarcodeAttachment ?? false,
      enableQuantityInspection: enableFields.enableQuantityInspection ?? false,
      enableBubbleWrap: enableFields.enableBubbleWrap ?? false,
      enableDoubleBubbleWrap: enableFields.enableDoubleBubbleWrap ?? false,
      enablePutInBag: enableFields.enablePutInBag ?? false,
      enableFlyerPrinting: enableFields.enableFlyerPrinting ?? false,
      enableAdvancePayment: enableFields.enableAdvancePayment ?? false,
      enableBtoBReturn: enableFields.enableBtoBReturn ?? false,
      enableSpecialIncidentalWork: enableFields.enableSpecialIncidentalWork ?? false,
      enableCheckExpirationDate: enableFields.enableCheckExpirationDate ?? false,
      enableRegisterItemSize: enableFields.enableRegisterItemSize ?? false,
      siteCode: null,
      supplierCode: null,
    };
  }),
});

const isArrivalPlanSelectable = (poStateCode?: string | null) =>
  poStateCode !== PO_STATE_CODE.RECEIVED && poStateCode !== PO_STATE_CODE.AWAITING_STORAGE;

const createArrivalPlanColumns = (
  labelPrintCounts: Record<string, number>,
  setLabelPrintCounts: React.Dispatch<React.SetStateAction<Record<string, number>>>,
  onEdit?: (itemPONo: string) => void,
  onDelete?: (itemPONo: string) => void,
  onRowItemLabel?: (labelType: 'type24' | 'type40', itemPONo: string) => void,
  onRowOuterLabel?: (action: 'create' | 'cancel', itemPONo: string) => void,
): ColumnDef<ItemPOPlanDto>[] => [
  {
    id: 'checkbox',
    meta: {
      sticky: 'left',
    },
    header: ({ table }) => {
      const rows = table.getRowModel().rows;
      const selectableRows = rows.filter((row) =>
        isArrivalPlanSelectable(row.original.poStateCode),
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
                const selectable = isArrivalPlanSelectable(row.original.poStateCode);
                row.toggleSelected(selectable ? checked : false);
              }
            }}
            aria-label={t('arrival.plan:table.selectAll')}
          />
          <div aria-hidden className="w-2.5 h-2.5 rounded-full bg-gray-300" />
        </div>
      );
    },
    cell: ({ row }) => {
      const poStateCode = row.original.poStateCode;
      const isSelectable = isArrivalPlanSelectable(poStateCode);

      return (
        <div className="flex items-center gap-2">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => isSelectable && row.toggleSelected(!!value)}
            disabled={!isSelectable}
            aria-label={t('arrival.plan:table.selectRow')}
          />
          <Badge className="flex items-center gap-1.5 px-2 rounded-full whitespace-nowrap">
            <span className={`h-2.5 w-2.5 rounded-full ${getPOStateDotColor(poStateCode)}`} />
            <span>{getPOStateLabel(poStateCode)}</span>
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: 'itemPONo',
    header: t('arrival.plan:table.header.itemPONo'),
    cell: ({ row }) => (
      <Link
        to={PageDef[PageEnum.ARRIVALS_PLAN_UPDATE].path}
        params={{ itemPONo: row.original.itemPONo }}
        className="font-medium text-primary hover:underline text-base"
      >
        {StringUtil.truncateText(row.original.itemPONo)}
      </Link>
    ),
  },
  {
    accessorKey: 'dateDelivPromise',
    header: t('arrival.plan:table.header.dateDelivPromise'),
    cell: ({ row }) => (
      <div className="min-w-24 text-base">{row.original.dateDelivPromise || '-'}</div>
    ),
  },
  {
    accessorKey: 'lotNo',
    header: t('arrival.plan:table.header.lotNo'),
    cell: ({ row }) => <div className="text-base">{row.original.lotNo || '-'}</div>,
  },
  {
    accessorKey: 'salesPageURL',
    header: t('arrival.plan:table.header.item'),
    cell: ({ row }) => (
      <div className="min-w-40">
        <ItemImageList
          item={{
            salesPageURL: row.original.salesPageURL,
            itemNo: row.original.itemNo,
            itemName: row.original.itemName,
            caseShippingFlag: row.original.caseShippingFlag,
          }}
          showCaseShipping
        />
      </div>
    ),
  },
  {
    accessorKey: 'itemNo',
    header: t('arrival.plan:table.header.itemNoGtinCode'),
    cell: ({ row }) => (
      <div className="text-base">
        <div>
          <Link
            to={PageDef[PageEnum.ITEM_UPDATE].path}
            params={{ itemNo: row.original.itemNo }}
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
    header: t('arrival.plan:table.header.itemName'),
    cell: ({ row }) => (
      <div className="text-base min-w-[320px]" title={row.original.itemName}>
        {StringUtil.truncateText(row.original.itemName)}
      </div>
    ),
  },
  {
    accessorKey: 'qtyPOOrigin',
    header: t('arrival.plan:table.header.qtyPOOrigin'),
    cell: ({ row }) => (
      <div className="text-base">
        {row.original.qtyPOOrigin
          ? `${row.original.qtyPOOrigin.toLocaleString()} ${t('arrival.plan:table.unit')}`
          : '-'}
      </div>
    ),
  },
  {
    accessorKey: 'packageId',
    header: t('arrival.plan:table.header.packageId'),
    cell: ({ row }) => <div className="text-base">{row.original.packingID ?? '-'}</div>,
  },
  {
    accessorKey: 'whTaskName',
    header: t('arrival.plan:table.header.whTaskName'),
    cell: ({ row }) => {
      const plan = row.original;
      const tasks =
        plan.whTaskName && plan.whTaskName.length > 0
          ? plan.whTaskName
          : (() => {
              const enableFields = getEnableFieldsFromPlan(plan);
              return Object.entries(enableFields)
                .filter(([, v]) => v === true)
                .map(([field]) => ENABLE_FIELD_TO_WH_TASK_LABEL[field])
                .filter(Boolean) as string[];
            })();
      if (tasks.length === 0) return <div className="text-base">-</div>;
      return (
        <div className="flex flex-wrap gap-1 text-base">
          {tasks.map((task, index) => (
            <Badge
              key={`${row.original.itemPONo}-task-${index}`}
              className="px-2 py-0.5 text-sm font-medium bg-gray-100 text-gray-700"
            >
              {task}
            </Badge>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: 'siteName',
    header: t('arrival.plan:table.header.siteName'),
    cell: ({ row }) => <div className="text-base min-w-24">{row.original.siteName || '-'}</div>,
  },
  {
    accessorKey: 'arrivalTransporterTypeName',
    header: t('arrival.plan:table.header.arrivalTransporterTypeName'),
    cell: ({ row }) => (
      <div className="text-base min-w-24">{row.original.arrivalTransporterTypeName || '-'}</div>
    ),
  },
  {
    accessorKey: 'labelPrintCount',
    header: t('arrival.plan:table.header.labelPrintCount'),
    cell: ({ row }) => {
      const itemPONo = row.original.itemPONo;
      const count =
        labelPrintCounts[itemPONo] ??
        (row.original.qtyPOOrigin != null && row.original.qtyPOOrigin > 0
          ? row.original.qtyPOOrigin
          : 1);
      return (
        <div className="w-20">
          <Input
            type="number"
            min="0"
            value={count}
            onChange={(e) => {
              const value = Number.parseInt(e.target.value, 10) || 0;
              setLabelPrintCounts((prev) => ({
                ...prev,
                [itemPONo]: value,
              }));
            }}
            className="w-full"
          />
        </div>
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
        <PopoverContent className="p-2 w-56 space-y-2">
          <div>
            <div className="px-2 pb-1 text-sm font-medium text-gray-500">
              {t('arrival.plan:table.toolbar.itemLabel.button')}
            </div>
            <button
              type="button"
              className="flex w-full items-center gap-3 px-2 py-2 text-sm text-gray-900 hover:bg-gray-100 rounded"
              onClick={() => onRowItemLabel?.('type24', row.original.itemPONo)}
            >
              <BarcodeIcon className="h-4 w-4 text-gray-700" />
              <span>{t('arrival.plan:table.toolbar.itemLabel.type24')}</span>
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-3 px-2 py-2 text-sm text-gray-900 hover:bg-gray-100 rounded"
              onClick={() => onRowItemLabel?.('type40', row.original.itemPONo)}
            >
              <BarcodeIcon className="h-4 w-4 text-gray-700" />
              <span>{t('arrival.plan:table.toolbar.itemLabel.type40')}</span>
            </button>
          </div>

          <div className="border-t border-gray-100 pt-2">
            <div className="px-2 pb-1 text-sm font-medium text-gray-500">
              {t('arrival.plan:table.toolbar.outerLabel.button')}
            </div>
            <button
              type="button"
              className="flex w-full items-center gap-3 px-2 py-2 text-sm text-gray-900 hover:bg-gray-100 rounded"
              onClick={() => onRowOuterLabel?.('create', row.original.itemPONo)}
            >
              <FileReportAddIcon className="h-4 w-4 text-gray-700" />
              <span>{t('arrival.plan:table.toolbar.outerLabel.create')}</span>
            </button>
            <button
              type="button"
              className="flex w-full items-center gap-3 px-2 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
              onClick={() => onRowOuterLabel?.('cancel', row.original.itemPONo)}
            >
              <FileReportIcon className="h-4 w-4 text-red-600" />
              <span>{t('arrival.plan:table.toolbar.outerLabel.cancel')}</span>
            </button>
          </div>

          <div className="border-t border-gray-100 pt-2 space-y-1">
            {onEdit && (
              <Link
                to={PageDef[PageEnum.ARRIVALS_PLAN_UPDATE].path}
                params={{ itemPONo: row.original.itemPONo }}
                preload={false}
                className="flex w-full items-center gap-3 px-2 py-2 text-sm text-gray-900 hover:bg-gray-100 rounded no-underline"
              >
                <EditIcon className="h-4 w-4" />
                <span>{t('arrival.plan:table.action.update')}</span>
              </Link>
            )}
            {onDelete &&
              row.original.poStateCode !== PO_STATE_CODE.RECEIVED &&
              !(row.original.packingID != null && String(row.original.packingID).trim() !== '') && (
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-2 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                  onClick={() => onDelete(row.original.itemPONo)}
                >
                  <DeleteIcon className="h-4 w-4" />
                  <span>{t('arrival.plan:table.action.delete')}</span>
                </button>
              )}
          </div>
        </PopoverContent>
      </Popover>
    ),
    enableSorting: false,
  },
];

type ArrivalPlanDataTableProps = {
  searchCondition: SearchArrivalPlansConditionFormType;
  setSelectedItemPONos: React.Dispatch<React.SetStateAction<string[]>>;
  selectedItemPONos: string[];
  onBulkDelete: () => void;
};

const ArrivalPlanDataTable: React.FC<ArrivalPlanDataTableProps> = ({
  searchCondition,
  setSelectedItemPONos,
  selectedItemPONos,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = usePageHistoryState();
  const [labelPrintCounts, setLabelPrintCounts] = useState<Record<string, number>>({});
  const { data: exportSettingsData, isFetched: isExportSettingsFetched } = useExportSettings();
  const { downloadItemLabelPdf } = useDownloadItemLabelPdf();
  const { downloadOuterLabelPdf } = useDownloadOuterLabelPdf();
  const { downloadOuterLabelMultiPdf } = useDownloadOuterLabelMultiPdf();
  const { cancelOuterLabel } = useCancelOuterLabel();
  const { exportArrivalPlans, isExportingArrivalPlans } = useArrivalPlanCsvExport();
  const [outerLabelCreateModal, setOuterLabelCreateModal] = useState<{
    open: boolean;
    itemPONos: string[];
    scheduledQuantity: number;
  }>({
    open: false,
    itemPONos: [],
    scheduledQuantity: 0,
  });
  const [outerLabelConfirmModal, setOuterLabelConfirmModal] = useState<{
    open: boolean;
    itemPONos: string[];
  }>({
    open: false,
    itemPONos: [],
  });
  const [outerLabelCancelConfirmDialog, setOuterLabelCancelConfirmDialog] = useState<{
    open: boolean;
    itemPONos: string[];
  }>({
    open: false,
    itemPONos: [],
  });
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
    itemPONos: string[];
    type: 'single' | 'bulk';
  }>({
    open: false,
    itemPONos: [],
    type: 'bulk',
  });

  const { cancelArrivalPlans, isCanceling } = useArrivalPlanMutation();
  const selectedPlanCacheRef = useRef<Map<string, ItemPOPlanDto>>(new Map());

  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [searchCondition, currentPage],
  );

  const { data, isLoading } = useArrivalPlansQuery(apiSearchCondition);

  const plans = data?.itemPOPlans || [];
  const refreshPackingIds = useCallback(
    async (itemPONos: string[]) => {
      if (itemPONos.length === 0) return;

      const latest = await arrivalApi.getArrivalPlans(apiSearchCondition);
      const targetSet = new Set(itemPONos);
      const latestPackingIdByItemPONo = new Map(
        latest.itemPOPlans
          .filter((plan) => targetSet.has(plan.itemPONo))
          .map((plan) => [plan.itemPONo, plan.packingID ?? null] as const),
      );

      queryClient.setQueryData<InternalGetArrivalPlansResponseDto>(
        queryKeys.arrival.plans(apiSearchCondition),
        (current) => {
          if (!current) return current;
          return {
            ...current,
            itemPOPlans: current.itemPOPlans.map((plan) => {
              if (!latestPackingIdByItemPONo.has(plan.itemPONo)) return plan;
              return {
                ...plan,
                packingID: latestPackingIdByItemPONo.get(plan.itemPONo) ?? null,
              };
            }),
          };
        },
      );
    },
    [apiSearchCondition, queryClient],
  );
  const filteredPlans = useMemo(() => {
    if (!searchCondition.poStateCode) {
      return plans;
    }
    return plans.filter((plan) => plan.poStateCode === searchCondition.poStateCode);
  }, [plans, searchCondition.poStateCode]);
  const totalCount = searchCondition.poStateCode ? filteredPlans.length : (data?.totalCount ?? 0);
  const totalQuantity = useMemo(
    () => filteredPlans.reduce((sum, plan) => sum + (plan.qtyPOOrigin || 0), 0),
    [filteredPlans],
  );
  const planMap = useMemo(
    () => new Map(filteredPlans.map((plan) => [plan.itemPONo, plan])),
    [filteredPlans],
  );
  const lookupPlan = useCallback(
    (itemPONo: string): ItemPOPlanDto | undefined =>
      planMap.get(itemPONo) ?? selectedPlanCacheRef.current.get(itemPONo),
    [planMap],
  );
  const getSelectedPlans = useCallback(
    (itemPONos: string[]): ItemPOPlanDto[] => {
      const selectedPlans: ItemPOPlanDto[] = [];
      for (const itemPONo of itemPONos) {
        const plan = lookupPlan(itemPONo);
        if (plan) {
          selectedPlans.push(plan);
        }
      }
      return selectedPlans;
    },
    [lookupPlan],
  );
  const arrivalExportSettings = useMemo(
    () =>
      exportSettingsData?.exportSettings.filter(
        (setting) => setting.exportFormatType === 'ItemPO',
      ) ?? [],
    [exportSettingsData],
  );
  const arrivalExportSettingOptions = useMemo<ArrivalExportSettingOption[]>(
    () => [
      {
        exportFormatID: DEFAULT_ARRIVAL_EXPORT_FORMAT_ID,
        exportFormatName: t('arrival.plan:table.toolbar.export.defaultFormat'),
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
  const [isItemLabelMenuOpen, setIsItemLabelMenuOpen] = useState(false);
  const [isOuterLabelMenuOpen, setIsOuterLabelMenuOpen] = useState(false);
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

  useEffect(() => {
    setLabelPrintCounts((prev) => {
      const newCounts: Record<string, number> = { ...prev };
      let hasChanges = false;
      for (const plan of filteredPlans) {
        if (!(plan.itemPONo in newCounts)) {
          newCounts[plan.itemPONo] =
            plan.qtyPOOrigin != null && plan.qtyPOOrigin > 0 ? plan.qtyPOOrigin : 1;
          hasChanges = true;
        }
      }
      return hasChanges ? newCounts : prev;
    });
  }, [filteredPlans]);

  useEffect(() => {
    const selected = new Set(selectedItemPONos);
    for (const plan of filteredPlans) {
      if (selected.has(plan.itemPONo)) {
        selectedPlanCacheRef.current.set(plan.itemPONo, plan);
      }
    }
    for (const key of selectedPlanCacheRef.current.keys()) {
      if (!selected.has(key)) {
        selectedPlanCacheRef.current.delete(key);
      }
    }
  }, [filteredPlans, selectedItemPONos]);

  const handleEdit = useCallback(
    (itemPONo: string) => {
      navigate({
        to: PageDef[PageEnum.ARRIVALS_PLAN_UPDATE].path,
        params: { itemPONo },
      });
    },
    [navigate],
  );

  const handleDelete = useCallback(
    (itemPONo: string) => {
      const plan = planMap.get(itemPONo);
      const hasOuterLabelCreated = plan?.packingID != null && String(plan.packingID).trim() !== '';
      if (hasOuterLabelCreated) {
        toast.error(t('arrival.plan:deleteConfirmDialog.outerLabelCreated'));
        return;
      }
      setDeleteConfirmDialog({
        open: true,
        itemPONos: [itemPONo],
        type: 'single',
      });
    },
    [planMap],
  );

  const handleConfirmDelete = () => {
    const { itemPONos } = deleteConfirmDialog;
    if (itemPONos.length === 0) {
      setDeleteConfirmDialog({ open: false, itemPONos: [], type: 'bulk' });
      return;
    }

    const selectedPlans = getSelectedPlans(itemPONos);
    const hasOuterLabelCreated = selectedPlans.some(
      (plan) => plan.packingID != null && plan.packingID !== '',
    );
    if (hasOuterLabelCreated) {
      toast.error(t('arrival.plan:deleteConfirmDialog.outerLabelCreated'));
      setDeleteConfirmDialog({ open: false, itemPONos: [], type: 'bulk' });
      return;
    }

    const deletableItemPONos = itemPONos.filter((itemPONo) => {
      const plan = lookupPlan(itemPONo);
      return plan != null && isArrivalPlanSelectable(plan.poStateCode);
    });
    if (deletableItemPONos.length === 0) {
      toast.error(t('arrival.plan:deleteConfirmDialog.receivedCannotDelete'));
      setDeleteConfirmDialog({ open: false, itemPONos: [], type: 'bulk' });
      return;
    }

    cancelArrivalPlans(
      { itemPONos: deletableItemPONos },
      {
        onSuccess: () => {
          toast.success(
            deleteConfirmDialog.type === 'single'
              ? t('arrival.plan:deleteConfirmDialog.success', { count: 1 })
              : t('arrival.plan:deleteConfirmDialog.success', { count: deletableItemPONos.length }),
          );
          setDeleteConfirmDialog({ open: false, itemPONos: [], type: 'bulk' });
          setSelectedItemPONos([]);
        },
        onError: () => {
          toast.error(t('arrival.plan:deleteConfirmDialog.error'));
        },
      },
    );
  };

  const buildItemLabels = useCallback(
    (itemPONos: string[]): InternalItemLabelDto[] =>
      itemPONos.flatMap((itemPONo) => {
        const plan = lookupPlan(itemPONo);
        if (!plan) return [];
        const labelCount =
          labelPrintCounts[itemPONo] ??
          (plan.qtyPOOrigin != null && plan.qtyPOOrigin > 0 ? plan.qtyPOOrigin : 1);
        if (labelCount <= 0) return [];
        return [
          {
            itemNo: plan.itemNo,
            itemPONo: plan.itemPONo,
            labelCount,
          },
        ];
      }),
    [labelPrintCounts, lookupPlan],
  );

  const handleItemLabelDownload = useCallback(
    (labelType: 'type24' | 'type40', itemPONos: string[]) => {
      const itemLabels = buildItemLabels(itemPONos);
      if (itemLabels.length === 0) {
        toast.error(t('arrival.plan:toast.itemLabelCountRequired'));
        return;
      }
      toast.info(t('arrival.plan:toast.itemLabelDownloading'));
      downloadItemLabelPdf(
        {
          printType: ITEM_LABEL_PRINT_TYPE_MAP[labelType],
          itemLabels,
        },
        {
          onError: (error) => {
            toast.error(getErrorMessage(error, t('arrival.plan:toast.itemLabelDownloadFailed')));
          },
        },
      );
    },
    [buildItemLabels, downloadItemLabelPdf],
  );

  const handleRowItemLabel = useCallback(
    (labelType: 'type24' | 'type40', itemPONo: string) => {
      handleItemLabelDownload(labelType, [itemPONo]);
    },
    [handleItemLabelDownload],
  );

  const handleOuterLabelDownload = useCallback(
    (plan: ItemPOPlanDto, boxes?: InternalPOLabelBoxDto[]) => {
      const requestBody = buildOuterLabelSingleRequest(plan, boxes);
      toast.info(t('arrival.plan:toast.outerLabelDownloading'));
      downloadOuterLabelPdf(requestBody, {
        onSuccess: async () => {
          await refreshPackingIds([plan.itemPONo]);
          toast.success(t('arrival.plan:outerLabelConfirm.success'));
        },
        onError: (error) => {
          const message = getErrorMessage(error, t('arrival.plan:toast.outerLabelDownloadFailed'));
          toast.error(message);
        },
      });
    },
    [downloadOuterLabelPdf, refreshPackingIds],
  );

  const handleOuterLabelMultiDownload = useCallback(
    (selectedPlans: ItemPOPlanDto[]) => {
      const requestBody = buildOuterLabelMultiRequest(selectedPlans);
      toast.info(t('arrival.plan:toast.outerLabelDownloading'));
      downloadOuterLabelMultiPdf(requestBody, {
        onSuccess: async () => {
          await refreshPackingIds(selectedPlans.map((plan) => plan.itemPONo));
          toast.success(t('arrival.plan:outerLabelConfirm.success'));
        },
        onError: (error) => {
          const message = getErrorMessage(error, t('arrival.plan:toast.outerLabelDownloadFailed'));
          toast.error(message);
        },
      });
    },
    [downloadOuterLabelMultiPdf, refreshPackingIds],
  );

  const handleOuterLabelCancelResult = useCallback(
    async (responses: InternalCancelPOLabelResponseDto[]) => {
      if (!responses.length) {
        toast.error(t('arrival.plan:toast.outerLabelCancelFailed'));
        return;
      }
      const canceledItemPONos = responses
        .filter((response) => response.canceled)
        .map((response) => response.itemPONo);
      if (canceledItemPONos.length > 0) {
        await refreshPackingIds(canceledItemPONos);
      }
      const successCount = responses.filter((response) => response.canceled).length;
      const failedCount = responses.length - successCount;

      if (failedCount === 0) {
        toast.success(t('arrival.plan:toast.outerLabelCancelSuccess', { count: successCount }));
        return;
      }

      if (successCount === 0) {
        const fallbackMessage = t('arrival.plan:toast.outerLabelCancelFailed');
        const errorMessage = responses.find((response) => response.error?.message)?.error?.message;
        toast.error(errorMessage || fallbackMessage);
        return;
      }

      toast.error(
        t('arrival.plan:toast.outerLabelCancelPartial', {
          success: successCount,
          failed: failedCount,
        }),
      );
    },
    [refreshPackingIds],
  );

  const handleOuterLabelCancel = useCallback(
    (itemPONos: string[]) => {
      if (!itemPONos.length) {
        return;
      }
      cancelOuterLabel(
        { itemPONos },
        {
          onSuccess: handleOuterLabelCancelResult,
          onError: (error) => {
            toast.error(getErrorMessage(error, t('arrival.plan:toast.outerLabelCancelFailed')));
          },
        },
      );
    },
    [cancelOuterLabel, handleOuterLabelCancelResult],
  );

  const handleRowOuterLabel = useCallback(
    (action: 'create' | 'cancel', itemPONo: string) => {
      if (action === 'create') {
        const plan = filteredPlans.find((p) => p.itemPONo === itemPONo);
        if (!plan) return;
        const hasOuterLabel = plan.packingID != null && String(plan.packingID).trim() !== '';
        if (hasOuterLabel) {
          toast.error(t('arrival.plan:outerLabelConfirm.alreadyCreated'));
          return;
        }
        setOuterLabelConfirmModal({
          open: true,
          itemPONos: [itemPONo],
        });
      } else {
        setOuterLabelCancelConfirmDialog({
          open: true,
          itemPONos: [itemPONo],
        });
      }
    },
    [filteredPlans],
  );

  const handleClickOuterLabel = (action: 'create' | 'cancel') => {
    if (action === 'create' && selectedItemPONos.length > 0) {
      const selectedPlans = getSelectedPlans(selectedItemPONos);
      const hasAnyWithOuterLabel = selectedPlans.some(
        (plan) => plan.packingID != null && String(plan.packingID).trim() !== '',
      );
      if (hasAnyWithOuterLabel) {
        toast.error(t('arrival.plan:outerLabelConfirm.alreadyCreated'));
        return;
      }
      setOuterLabelConfirmModal({
        open: true,
        itemPONos: selectedItemPONos,
      });
    } else {
      setOuterLabelCancelConfirmDialog({
        open: true,
        itemPONos: selectedItemPONos,
      });
    }
  };

  const handleOuterLabelCancelConfirm = () => {
    const { itemPONos } = outerLabelCancelConfirmDialog;
    setOuterLabelCancelConfirmDialog({ open: false, itemPONos: [] });
    handleOuterLabelCancel(itemPONos);
  };

  const handleOuterLabelConfirmConfirm = () => {
    // After confirmation, open the create form modal
    const selectedPlans = getSelectedPlans(outerLabelConfirmModal.itemPONos);
    if (selectedPlans.length === 0) {
      return;
    }
    setOuterLabelConfirmModal((prev) => ({ ...prev, open: false }));

    if (selectedPlans.length === 1) {
      const plan = selectedPlans[0];
      if ((plan.qtyPOOrigin || 0) <= 1) {
        handleOuterLabelDownload(plan);
        return;
      }
      setOuterLabelCreateModal({
        open: true,
        itemPONos: [plan.itemPONo],
        scheduledQuantity: plan.qtyPOOrigin || 0,
      });
      return;
    }

    const baseItemNo = selectedPlans[0].itemNo;
    const isSameSku = selectedPlans.every((plan) => plan.itemNo === baseItemNo);
    if (isSameSku) {
      const scheduledQuantity = selectedPlans.reduce(
        (sum, plan) => sum + (plan.qtyPOOrigin || 0),
        0,
      );
      if (scheduledQuantity <= 1) {
        handleOuterLabelDownload(selectedPlans[0]);
        return;
      }
      setOuterLabelCreateModal({
        open: true,
        itemPONos: outerLabelConfirmModal.itemPONos,
        scheduledQuantity,
      });
      return;
    }

    handleOuterLabelMultiDownload(selectedPlans);
  };

  const handleOuterLabelCreateConfirm = (boxCount: number, boxQuantities: number[]) => {
    // After form submission, actually create the label
    const [itemPONo] = outerLabelCreateModal.itemPONos;
    if (!itemPONo) {
      return;
    }
    const plan = lookupPlan(itemPONo);
    if (!plan) {
      return;
    }
    const boxes: InternalPOLabelBoxDto[] = boxQuantities.slice(0, boxCount).map((qty, index) => ({
      boxNo: index + 1,
      qtyPOOrigin: qty,
    }));
    setOuterLabelCreateModal((prev) => ({ ...prev, open: false }));
    handleOuterLabelDownload(plan, boxes);
  };

  const arrivalPlanColumns = useMemo(
    () =>
      createArrivalPlanColumns(
        labelPrintCounts,
        setLabelPrintCounts,
        handleEdit,
        handleDelete,
        handleRowItemLabel,
        handleRowOuterLabel,
      ),
    [labelPrintCounts, handleEdit, handleDelete, handleRowItemLabel, handleRowOuterLabel],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSelectExportFormat = (setting: ArrivalExportSettingOption) => {
    if (isExportingArrivalPlans) {
      return;
    }
    setSelectedExportFormatId(setting.exportFormatID);
  };

  const handleExport = useCallback(() => {
    if (!selectedExportFormatId || arrivalExportSettingOptions.length === 0) {
      toast.error(t('arrival.plan:table.toolbar.export.noFormat'));
      return;
    }
    const { limit: _limit, offset: _offset, ...filters } = searchCondition;
    exportArrivalPlans(
      {
        exportFormatId: selectedExportFormatId,
        ...filters,
      },
      {
        encodingHint: selectedExportFormat?.characterEncoding,
        formatName: selectedExportFormat?.exportFormatName,
        onSuccess: () => {
          toast.success(t('arrival.plan:table.toolbar.export.success'));
        },
        onError: () => {
          toast.error(t('arrival.plan:table.toolbar.export.error'));
        },
      },
    );
  }, [
    arrivalExportSettingOptions.length,
    exportArrivalPlans,
    searchCondition,
    selectedExportFormat?.characterEncoding,
    selectedExportFormat?.exportFormatName,
    selectedExportFormatId,
  ]);

  const handleClickItemLabel = (labelType: 'type24' | 'type40') => {
    handleItemLabelDownload(labelType, selectedItemPONos);
  };

  const handleRowSelectionChange = useCallback(
    (selectedRows: Record<string, boolean>) => {
      const currentPageItemPONos = new Set(filteredPlans.map((plan) => plan.itemPONo));
      const selectedCurrentPageItemPONos = Object.keys(selectedRows).filter((key) => {
        if (!selectedRows[key]) return false;
        const plan = planMap.get(key);
        return isArrivalPlanSelectable(plan?.poStateCode);
      });
      setSelectedItemPONos((prev) => {
        const next = prev.filter((itemPONo) => !currentPageItemPONos.has(itemPONo));
        for (const itemPONo of selectedCurrentPageItemPONos) {
          next.push(itemPONo);
        }
        return next;
      });
    },
    [filteredPlans, planMap, setSelectedItemPONos],
  );

  const isExportDisabled =
    isExportingArrivalPlans ||
    !selectedExportFormatId ||
    arrivalExportSettingOptions.length === 0 ||
    filteredPlans.length === 0;
  const exportDropdownMenu = (
    <div className="w-64">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="text-sm font-medium text-gray-900">
          {t('arrival.plan:table.toolbar.export.menuTitle')}
        </div>
        <NavigateNextIcon className="h-4 w-4 text-gray-500" />
      </div>
      <div className="px-4 pt-3 pb-2 text-sm font-medium text-gray-500 uppercase tracking-wide">
        {t('arrival.plan:table.toolbar.export.formatLabel')}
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
          {t('arrival.plan:table.toolbar.export.empty')}
        </div>
      )}
    </div>
  );

  return (
    <>
      {isLoading ? (
        <Loading />
      ) : (
        <ArrivalPlanDataTableEl
          data={filteredPlans}
          columns={arrivalPlanColumns}
          getRowId={(row: ItemPOPlanDto) => row.itemPONo}
          pageSize={DEFAULT_LIMIT}
          isServerSide={true}
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          toolbarContent={
            <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                {selectedItemPONos.length > 0 ? (
                  <div className="flex w-full flex-col gap-2 md:flex-row md:items-center md:gap-4">
                    <div className="flex flex-wrap items-center gap-2 md:flex-nowrap md:gap-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const selectedPlans = getSelectedPlans(selectedItemPONos);
                          const hasOuterLabelCreated = selectedPlans.some(
                            (plan) =>
                              plan.packingID != null && String(plan.packingID).trim() !== '',
                          );
                          if (hasOuterLabelCreated) {
                            toast.error(t('arrival.plan:deleteConfirmDialog.outerLabelCreated'));
                            return;
                          }
                          setDeleteConfirmDialog({
                            open: true,
                            itemPONos: selectedItemPONos,
                            type: 'bulk',
                          });
                        }}
                        className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-600"
                      >
                        <DeleteIcon className="mr-2 h-4 w-4" />
                        {t('arrival.plan:table.toolbar.bulkDelete.button')}
                      </Button>
                      <Popover open={isItemLabelMenuOpen} onOpenChange={setIsItemLabelMenuOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" type="button">
                            <ClipboardListIcon className="mr-2 h-4 w-4" />
                            {t('arrival.plan:table.toolbar.itemLabel.button')}
                            <NavigateDownwardIcon className="ml-2 h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-64 p-0">
                          <div className="w-64">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                              <div className="text-sm font-medium text-gray-900">
                                {t('arrival.plan:table.toolbar.itemLabel.menuTitle')}
                              </div>
                            </div>
                            <div className="py-1">
                              <button
                                type="button"
                                className="flex w-full items-center gap-3 px-4 py-3 text-base text-gray-900 hover:bg-gray-100"
                                onClick={() => {
                                  setIsItemLabelMenuOpen(false);
                                  handleClickItemLabel('type24');
                                }}
                              >
                                <BarcodeIcon className="h-5 w-5 text-gray-600" />
                                <span>{t('arrival.plan:table.toolbar.itemLabel.type24')}</span>
                              </button>
                              <button
                                type="button"
                                className="flex w-full items-center gap-3 px-4 py-3 text-base text-gray-900 hover:bg-gray-100"
                                onClick={() => {
                                  setIsItemLabelMenuOpen(false);
                                  handleClickItemLabel('type40');
                                }}
                              >
                                <BarcodeIcon className="h-4 w-4 text-gray-600" />
                                <span>{t('arrival.plan:table.toolbar.itemLabel.type40')}</span>
                              </button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                      <Popover open={isOuterLabelMenuOpen} onOpenChange={setIsOuterLabelMenuOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" type="button">
                            <BoxPalletIcon className="mr-2 h-4 w-4" />
                            {t('arrival.plan:table.toolbar.outerLabel.button')}
                            <NavigateDownwardIcon className="ml-2 h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-64 p-0">
                          <div className="w-64">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                              <div className="text-sm font-medium text-gray-900">
                                {t('arrival.plan:table.toolbar.outerLabel.menuTitle')}
                              </div>
                            </div>
                            <div className="py-1">
                              <button
                                type="button"
                                className="flex w-full items-center gap-3 px-4 py-2 text-base text-gray-900 hover:bg-gray-100"
                                onClick={() => {
                                  setIsOuterLabelMenuOpen(false);
                                  handleClickOuterLabel('create');
                                }}
                              >
                                <FileReportAddIcon className="h-4 w-4 text-gray-600" />
                                <span>{t('arrival.plan:table.toolbar.outerLabel.create')}</span>
                              </button>
                              <button
                                type="button"
                                className="flex w-full items-center gap-3 px-4 py-2 text-base text-red-600 hover:bg-red-50"
                                onClick={() => {
                                  setIsOuterLabelMenuOpen(false);
                                  handleClickOuterLabel('cancel');
                                }}
                              >
                                <FileReportIcon className="h-4 w-4 text-red-600" />
                                <span>{t('arrival.plan:table.toolbar.outerLabel.cancel')}</span>
                              </button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="text-base text-gray-600 md:whitespace-nowrap">
                      {t('arrival.plan:table.toolbar.selected', {
                        selected: selectedItemPONos.length,
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-base text-gray-600">
                    {t('arrival.plan:table.toolbar.summary', {
                      count: totalCount,
                      quantity: totalQuantity.toLocaleString(),
                    })}
                    {totalCount >= UI_COUNT_LIMIT && (
                      <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
                    )}
                  </div>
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
                      {isExportingArrivalPlans
                        ? t('arrival.plan:table.toolbar.export.exporting')
                        : t('arrival.plan:table.toolbar.export.export')}
                    </span>
                  </Button>
                )}
              </div>
            </div>
          }
          onRowSelectionChange={handleRowSelectionChange}
        />
      )}

      <OuterLabelCreateModal
        open={outerLabelCreateModal.open}
        onOpenChange={(open) =>
          setOuterLabelCreateModal((prev) => ({
            ...prev,
            open,
          }))
        }
        scheduledQuantity={outerLabelCreateModal.scheduledQuantity}
        onConfirm={handleOuterLabelCreateConfirm}
      />

      <OuterLabelConfirmModal
        open={outerLabelConfirmModal.open}
        onOpenChange={(open) =>
          setOuterLabelConfirmModal((prev) => ({
            ...prev,
            open,
          }))
        }
        onConfirm={handleOuterLabelConfirmConfirm}
      />

      {outerLabelCancelConfirmDialog.open && (
        <Dialog
          open={outerLabelCancelConfirmDialog.open}
          onOpenChange={(open) =>
            setOuterLabelCancelConfirmDialog({
              open,
              itemPONos: [],
            })
          }
        >
          <DialogContent className="w-full max-w-md text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center">
                <span className="text-white text-2xl font-bold leading-none">!</span>
              </div>
            </div>
            <DialogTitle>{t('arrival.plan:outerLabelCancelConfirmDialog.title')}</DialogTitle>
            <div className="text-sm text-gray-600 mt-2">
              <p>{t('arrival.plan:outerLabelCancelConfirmDialog.messageLine1')}</p>
              <p>{t('arrival.plan:outerLabelCancelConfirmDialog.messageLine2')}</p>
            </div>

            <DialogFooter className="mt-6 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setOuterLabelCancelConfirmDialog({ open: false, itemPONos: [] })}
                >
                  {t('arrival.plan:outerLabelCancelConfirmDialog.cancel')}
                </Button>
                <Button
                  className="w-1/2 bg-red-500 hover:bg-red-600 text-white"
                  onClick={handleOuterLabelCancelConfirm}
                >
                  {t('arrival.plan:outerLabelCancelConfirmDialog.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={(open) =>
            setDeleteConfirmDialog({
              open,
              itemPONos: [],
              type: 'bulk',
            })
          }
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('arrival.plan:deleteConfirmDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">
              {deleteConfirmDialog.type === 'single'
                ? t('arrival.plan:deleteConfirmDialog.singleMessage', {
                    itemPONo: deleteConfirmDialog.itemPONos[0],
                  })
                : t('arrival.plan:deleteConfirmDialog.bulkMessage', {
                    count: deleteConfirmDialog.itemPONos.length,
                  })}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() =>
                    setDeleteConfirmDialog({ open: false, itemPONos: [], type: 'bulk' })
                  }
                >
                  {t('arrival.plan:deleteConfirmDialog.cancel')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isCanceling}
                >
                  {isCanceling
                    ? t('common:deleting')
                    : t('arrival.plan:deleteConfirmDialog.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default ArrivalPlanDataTable;
