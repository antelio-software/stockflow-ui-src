import { DataTable, type DataTableProps } from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import type { InboundFeeItemApiDto } from '../../dtos/invoice-dto';

const InboundFeeDataTableEl = (props: DataTableProps<InboundFeeItemApiDto, unknown>) =>
  DataTable(props);

type InboundFeeRow = InboundFeeItemApiDto;

const createInboundFeeColumns = (): ColumnDef<InboundFeeRow>[] => [
  {
    accessorKey: 'dateDelivFinish',
    header: t('billing.fee-detail:table.dateDelivFinish'),
    cell: ({ row }) => {
      const dateDelivFinish = row.original.dateDelivFinish;
      if (!dateDelivFinish) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">
          {DateUtil.formatDateToYYYYMMDD(new Date(dateDelivFinish)) || dateDelivFinish}
        </div>
      );
    },
  },
  {
    accessorKey: 'itemNo',
    header: t('billing.fee-detail:table.itemNo'),
    cell: ({ row }) => {
      const itemNo = row.original.itemNo;
      if (!itemNo) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{itemNo}</div>;
    },
  },
  {
    accessorKey: 'costItems',
    header: t('billing.fee-detail:table.costItem'),
    cell: ({ row }) => {
      // Map fee fields to translation keys (only include non-zero fees)
      const costItems: string[] = [];
      if (row.original.quantityInspectionFee > 0)
        costItems.push('billing.fee-detail:costItems.quantityInspectionFee');
      if (row.original.mixedSortingFee > 0)
        costItems.push('billing.fee-detail:costItems.mixedSortingFee');
      if (row.original.barcodeAttachmentFee > 0)
        costItems.push('billing.fee-detail:costItems.barcodeAttachmentFee');
      if (row.original.putInBagFee > 0) costItems.push('billing.fee-detail:costItems.putInBagFee');
      if (row.original.flyerPrintingFee > 0)
        costItems.push('billing.fee-detail:costItems.flyerPrintingFee');
      if (row.original.bubbleWrapFee > 0)
        costItems.push('billing.fee-detail:costItems.bubbleWrapFee');
      if (row.original.doubleBubbleWrapFee > 0)
        costItems.push('billing.fee-detail:costItems.doubleBubbleWrapFee');
      if (row.original.bToBReturnFee > 0)
        costItems.push('billing.fee-detail:costItems.bToBReturnFee');
      if (row.original.specialIncidentalWorkFee > 0)
        costItems.push('billing.fee-detail:costItems.specialIncidentalWorkFee');
      if (row.original.checkExpirationDateFee > 0)
        costItems.push('billing.fee-detail:costItems.checkExpirationDateFee');
      if (row.original.registerItemSizeFee > 0)
        costItems.push('billing.fee-detail:costItems.registerItemSizeFee');

      if (!costItems || costItems.length === 0) return <div className="text-base">-</div>;
      return (
        <div className="flex flex-wrap gap-1">
          {costItems.map((item, index) => (
            <span
              key={`${item}-${row.original.itemNo ?? 'cost'}-${index}`}
              className="inline-flex items-center px-2 py-0.5 rounded text-base font-medium bg-gray-100 text-gray-700"
            >
              {t(item)}
            </span>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: 'qtyPO',
    header: t('billing.fee-detail:table.qtyPO'),
    cell: ({ row }) => {
      const qtyPO = row.original.qtyPO;
      return <div className="text-right text-base">{qtyPO.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'amtInboundFee',
    header: t('billing.fee-detail:table.amtInboundFee'),
    cell: ({ row }) => {
      const amtInboundFee = row.original.amtInboundFee;
      if (amtInboundFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return (
        <div className="text-right text-base font-semibold">
          {CurrencyUtil.format(amtInboundFee)}
        </div>
      );
    },
  },
];

type InboundFeeDataTableProps = {
  data: InboundFeeItemApiDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

const InboundFeeDataTable: React.FC<InboundFeeDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
}) => {
  const inboundFeeColumns = useMemo(() => createInboundFeeColumns(), []);

  return (
    <>
      <InboundFeeDataTableEl
        data={data}
        columns={inboundFeeColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </>
  );
};

export default InboundFeeDataTable;
