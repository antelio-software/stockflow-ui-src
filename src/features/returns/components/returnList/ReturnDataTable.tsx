import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  DataTable,
  type DataTableProps,
  DownloadIcon,
  toast,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef, Row } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { ITEM_TYPE_CODE, UI_COUNT_LIMIT } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../shared/constants/ui';
import { usePageHistoryState } from '../../../../shared/hooks/usePageHistoryState';
import Loading from '../../../../shared/layout/components/Loading';
import { ItemTypeIcon } from '../../../../shared/parts/ItemImage';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import type { InternalReturnedDto, InternalReturnedItemDto } from '../../dtos/returned-dto';
import type { SearchReturnsConditionFormType } from '../../form';
import { useReturnCsvExport, useReturnsQuery } from '../../hooks';

const ReturnDataTableEl = (props: DataTableProps<InternalReturnedDto, unknown>) => (
  <DataTable {...props} />
);

const knownPaymentMethods = new Set(['10', '50']);
const getPaymentMethodLabel = (code?: string | null) => {
  if (!code || !knownPaymentMethods.has(code)) {
    return t('return.list:table.transPaymentMethodCode.unknown');
  }
  return t(`return.list:table.transPaymentMethodCode.${code}`);
};

const RETURN_STATUS_COLOR_CLASS: Record<string, string> = {
  '480': 'bg-yellow-400',
  '600': 'bg-emerald-500',
};

const FIRST_COL_WIDTH = 56;
const firstColumnWidthClass =
  '[&_th:first-child]:w-[var(--first-col-width)] [&_th:first-child]:min-w-[var(--first-col-width)] [&_th:first-child]:max-w-[var(--first-col-width)] [&_td:first-child]:w-[var(--first-col-width)] [&_td:first-child]:min-w-[var(--first-col-width)] [&_td:first-child]:max-w-[var(--first-col-width)]';

const getReturnStatusBadgeLabel = (statusCode: string) => {
  if (statusCode === '480') {
    return t('return.list:table.status.480');
  }
  if (statusCode === '600') {
    return t('return.list:table.status.600');
  }
  return t('return.list:table.status.unknown');
};

const formatCurrency = (value?: number | null) => {
  return CurrencyUtil.format(value ?? null);
};

const formatOrdererInfo = (row: InternalReturnedDto) => {
  const addressParts = [
    row.orderPrefName,
    row.orderAddress1,
    row.orderAddress2,
    row.orderAddress3,
    row.orderAddress4,
  ].filter(Boolean);

  const zipLabel = row.orderZipCode
    ? t('return.list:table.orderer.zip', { zip: row.orderZipCode })
    : null;

  if (!row.orderName && addressParts.length === 0 && !zipLabel) {
    return <span className="text-base">{t('return.list:table.orderer.empty')}</span>;
  }

  return (
    <div className="space-y-1 min-w-56 text-base">
      {row.orderName ? <div className="font-medium">{row.orderName}</div> : null}
      {addressParts.length > 0 ? (
        <div className="text-sm text-gray-700">
          {zipLabel} {addressParts.join(' ')}
        </div>
      ) : null}
    </div>
  );
};

const ReturnItemsSubRow = ({
  items,
  isExpanded,
  toggleExpanded,
}: {
  items: InternalReturnedItemDto[];
  isExpanded: boolean;
  toggleExpanded: (value?: boolean) => void;
}) => {
  if (!items.length) {
    return (
      <div className="px-8 py-6 text-sm text-gray-600">{t('return.list:table.items.empty')}</div>
    );
  }

  const accordionValue = isExpanded ? 'return-items' : 'collapsed';
  return (
    <div className="bg-white px-6 py-4 text-sm text-gray-700">
      <Accordion
        type="single"
        collapsible
        value={accordionValue}
        onValueChange={(value) => toggleExpanded(value === 'return-items')}
        className="w-full"
      >
        <AccordionItem value="return-items">
          <AccordionTrigger className="py-2">
            {!isExpanded && (
              <div className="flex items-center gap-4">
                {items.map((item) => (
                  <div
                    key={item.itemNo}
                    className="w-10 h-10 bg-white rounded-md border border-gray-300 overflow-hidden"
                  >
                    {item?.salesPageURL ? (
                      <img
                        src={item.salesPageURL}
                        alt={item.itemNo}
                        className="w-full h-full object-cover rounded-md"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <ItemTypeIcon
                          className="w-4 h-4 text-gray-500"
                          itemTypeCode={ITEM_TYPE_CODE.ITEM}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="flex-1" />
            <div className="border px-1 rounded">{items.length}</div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="divide-y divide-gray-300 pt-2">
              {items.map((item) => (
                <div key={item.itemNo} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-md border border-gray-300 overflow-hidden">
                      {item?.salesPageURL ? (
                        <img
                          src={item.salesPageURL}
                          alt={item.itemNo}
                          className="w-full h-full object-cover rounded-md"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <ItemTypeIcon
                            className="w-4 h-4 text-gray-500"
                            itemTypeCode={ITEM_TYPE_CODE.ITEM}
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <p>{item.itemNo}</p>
                    </div>
                    <div>
                      <p>{item.itemName}</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">{item.qtyOrder} units</div>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

const createReturnColumns = (): ColumnDef<InternalReturnedDto>[] => [
  {
    accessorKey: 'ecOrderStateCode',
    meta: {
      sticky: 'left',
    },
    header: () => (
      <div className="flex w-full h-full items-center justify-center">
        <span
          aria-hidden
          className="ml-2 h-2.5 w-2.5 rounded-full border border-gray-300 bg-gray-100"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="w-full h-full flex items-center justify-center">
        <Badge className="flex items-center gap-1.5 px-2 rounded-full whitespace-nowrap">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              RETURN_STATUS_COLOR_CLASS[row.original.ecOrderStateCode] ?? 'bg-gray-300'
            }`}
          />
          <span>{getReturnStatusBadgeLabel(row.original.ecOrderStateCode)}</span>
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: 'returnNo',
    header: t('return.list:table.header.returnNo'),
    cell: ({ row }) => (
      <div className="flex items-start gap-3 text-base">
        <div className="space-y-1">{row.original.returnNo}</div>
      </div>
    ),
  },
  {
    accessorKey: 'orderNo',
    header: t('return.list:table.header.orderNo'),
    cell: ({ row }) => (
      <Link
        className="text-base text-primary hover:underline"
        to={PageDef[PageEnum.ORDER_SHIPPED_DETAIL].path}
        params={{ orderNo: row.original.orderNo, custShopCode: row.original.custShopCode }}
      >
        {row.original.orderNo}
      </Link>
    ),
  },
  {
    accessorKey: 'cashOnDeliveryTransInvNo',
    header: t('return.list:table.header.cashOnDeliveryTransInvNo'),
    cell: ({ row }) => (
      <span className="text-base">{row.original.cashOnDeliveryTransInvNo || '-'}</span>
    ),
  },
  {
    accessorKey: 'dateReturn',
    header: t('return.list:table.header.dateReturn'),
    cell: ({ row }) => <span className="text-base">{row.original.dateReturn || '-'}</span>,
  },
  {
    accessorKey: 'orderer',
    header: t('return.list:table.header.orderer'),
    cell: ({ row }) => formatOrdererInfo(row.original),
  },
  {
    accessorKey: 'returnReason',
    header: t('return.list:table.header.returnReason'),
    cell: ({ row }) => <span className="text-base">{row.original.returnReason || '-'}</span>,
  },
  {
    accessorKey: 'transPaymentMethodCode',
    header: t('return.list:table.header.transPaymentMethodCode'),
    cell: ({ row }) => (
      <span className="text-base">
        {getPaymentMethodLabel(row.original.transPaymentMethodCode)}
      </span>
    ),
  },
  {
    accessorKey: 'cashOnDeliveryCharge',
    header: t('return.list:table.header.cashOnDeliveryCharge'),
    cell: ({ row }) => (
      <span className="text-base">{formatCurrency(row.original.cashOnDeliveryCharge)}</span>
    ),
  },
];

interface ReturnDataTableProps {
  searchCondition: SearchReturnsConditionFormType;
}

const ReturnDataTable: React.FC<ReturnDataTableProps> = ({ searchCondition }) => {
  const [currentPage, setCurrentPage] = usePageHistoryState();

  const apiSearchCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: DEFAULT_LIMIT,
      offset: (currentPage - DEFAULT_PAGE) * DEFAULT_LIMIT,
    }),
    [searchCondition, currentPage],
  );

  const { data, isLoading, isFetching, isError } = useReturnsQuery(apiSearchCondition);
  const { exportReturns, isExporting } = useReturnCsvExport();

  const rows = data?.returnedList ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalQuantity = useMemo(
    () =>
      rows.reduce(
        (sum, row) => sum + row.items.reduce((itemSum, item) => itemSum + (item.qtyOrder ?? 0), 0),
        0,
      ),
    [rows],
  );
  const returnColumns = useMemo(() => createReturnColumns(), []);

  const returnRowExpansion = useMemo(
    () => ({
      behavior: 'accordion' as const,
      renderSubRowWhenCollapsed: true,
      getCanExpand: (row: Row<InternalReturnedDto>) => row.original.items.length > 0,
      renderSubRow: ({
        row,
        isExpanded,
        toggleExpanded,
      }: {
        row: Row<InternalReturnedDto>;
        isExpanded: boolean;
        toggleExpanded: (value?: boolean) => void;
      }) => (
        <ReturnItemsSubRow
          items={row.original.items}
          isExpanded={isExpanded}
          toggleExpanded={toggleExpanded}
        />
      ),
    }),
    [],
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleClickExport = () => {
    const exportParams = {
      returnNo: searchCondition.returnNo,
      orderNo: searchCondition.orderNo,
      cashOnDeliveryTransInvNo: searchCondition.cashOnDeliveryTransInvNo,
      returnReason: searchCondition.returnReason,
      dateReturnFrom: searchCondition.dateReturnFrom,
      dateReturnTo: searchCondition.dateReturnTo,
    };
    exportReturns(exportParams, {
      onSuccess: () => {
        toast.success(t('return.list:table.toolbar.export.success'));
      },
      onError: () => {
        toast.error(t('return.list:table.toolbar.export.error'));
      },
    });
  };

  if (isLoading || isFetching) {
    return <Loading />;
  }

  return (
    <>
      {isError ? (
        <div className="text-sm text-red-600 mb-4">{t('return.list:table.fetchError')}</div>
      ) : null}
      <div
        className={firstColumnWidthClass}
        style={{ '--first-col-width': `${FIRST_COL_WIDTH}px` } as React.CSSProperties}
      >
        <ReturnDataTableEl
          data={rows}
          columns={returnColumns}
          pageSize={DEFAULT_LIMIT}
          isServerSide
          totalCount={totalCount}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          rowExpansion={returnRowExpansion}
          toolbarContent={
            <div className="flex w-full flex-col gap-3 max-md:gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2 text-base text-gray-600">
                {t('return.list:table.toolbar.totalCount', {
                  total: totalCount,
                  quantity: totalQuantity.toLocaleString(),
                })}
                {totalCount >= UI_COUNT_LIMIT && (
                  <span className="text-red-600">{t('common:table.maxCountWarning')}</span>
                )}
              </div>
              <div className="flex items-center gap-2 max-md:w-full">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClickExport}
                  disabled={isExporting}
                  className="max-md:flex-1 max-md:min-w-0"
                >
                  <DownloadIcon className="mr-2 h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {isExporting
                      ? t('return.list:table.toolbar.export.exporting')
                      : t('return.list:table.toolbar.export.export')}
                  </span>
                </Button>
              </div>
            </div>
          }
        />
      </div>
    </>
  );
};

export default ReturnDataTable;

// http://localhost:5173/orders/update/SHP-001/ORD-20240325-1001
