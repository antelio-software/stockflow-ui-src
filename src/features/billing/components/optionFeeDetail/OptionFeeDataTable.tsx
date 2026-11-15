import { DataTable, type DataTableProps } from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import type { OptionFeeItemApiDto } from '../../dtos/invoice-dto';

const OptionFeeDataTableEl = (props: DataTableProps<OptionFeeItemApiDto, unknown>) =>
  DataTable(props);

type OptionFeeRow = OptionFeeItemApiDto;

const createOptionFeeColumns = (): ColumnDef<OptionFeeRow>[] => [
  {
    accessorKey: 'dateCredit',
    header: t('billing.fee-detail:table.date'),
    cell: ({ row }) => {
      const dateCredit = row.original.dateCredit;
      if (!dateCredit) return <div className="text-base">-</div>;
      return (
        <div className="text-base">
          {DateUtil.formatDateToYYYYMMDD(new Date(dateCredit)) || dateCredit}
        </div>
      );
    },
  },
  {
    accessorKey: 'target',
    header: t('billing.fee-detail:table.target'),
    cell: ({ row }) => {
      const target = row.original.target;
      if (!target) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{target}</div>;
    },
  },
  {
    accessorKey: 'totalDimensions',
    header: t('billing.fee-detail:table.productSize'),
    cell: ({ row }) => {
      const totalDimensions = row.original.totalDimensions;
      if (!totalDimensions) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{totalDimensions}</div>;
    },
  },
  {
    accessorKey: 'optionCommonName',
    header: t('billing.fee-detail:table.costItem'),
    cell: ({ row }) => {
      const optionCommonName = row.original.optionCommonName;
      if (!optionCommonName) return <div className="text-center text-base">-</div>;
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-base font-medium bg-gray-100 text-gray-700">
          {optionCommonName}
        </span>
      );
    },
  },
  {
    accessorKey: 'qty',
    header: t('billing.fee-detail:table.quantity'),
    cell: ({ row }) => {
      const qty = row.original.qty ?? 0;
      if (qty === 0) return <div className="text-right text-base" />;
      return <div className="text-right text-base">{qty.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'unitPrice',
    header: t('billing.fee-detail:table.unitPrice'),
    cell: ({ row }) => {
      const unitPrice = row.original.unitPrice ?? 0;
      if (unitPrice === 0) return <div className="text-center text-base">-</div>;
      return <div className="text-right text-base">{CurrencyUtil.format(unitPrice)}</div>;
    },
  },
  {
    accessorKey: 'amtOptionFee',
    header: t('billing.fee-detail:table.totalBillingAmount'),
    cell: ({ row }) => {
      const amtOptionFee = row.original.amtOptionFee ?? 0;
      if (amtOptionFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return (
        <div className="text-right text-base font-semibold">
          {CurrencyUtil.format(amtOptionFee)}
        </div>
      );
    },
  },
];

type OptionFeeDataTableProps = {
  data: OptionFeeItemApiDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

const OptionFeeDataTable: React.FC<OptionFeeDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
}) => {
  const optionFeeColumns = useMemo(() => createOptionFeeColumns(), []);

  return (
    <>
      <OptionFeeDataTableEl
        data={data}
        columns={optionFeeColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </>
  );
};

export default OptionFeeDataTable;
