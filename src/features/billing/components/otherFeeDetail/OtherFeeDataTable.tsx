import { DataTable, type DataTableProps } from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { CurrencyUtil } from '../../../../utils/currencyUtil';
import { DateUtil } from '../../../../utils/dateUtil';
import type { OtherFeeItemApiDto } from '../../dtos/invoice-dto';

const OtherFeeDataTableEl = (props: DataTableProps<OtherFeeItemApiDto, unknown>) =>
  DataTable(props);

type OtherFeeRow = OtherFeeItemApiDto;

const createOtherFeeColumns = (): ColumnDef<OtherFeeRow>[] => [
  {
    accessorKey: 'dateCredit',
    header: t('billing.fee-detail:table.date'),
    cell: ({ row }) => {
      const dateCredit = row.original.dateCredit;
      if (!dateCredit) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-base">
          {DateUtil.formatDateToYYYYMMDD(new Date(dateCredit)) || dateCredit}
        </div>
      );
    },
  },
  {
    accessorKey: 'paymentCategoryName',
    header: t('billing.fee-detail:table.accountTitle'),
    cell: ({ row }) => {
      const paymentCategoryName = row.original.paymentCategoryName;
      if (!paymentCategoryName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{paymentCategoryName}</div>;
    },
  },
  {
    accessorKey: 'paymentDtlCategoryName',
    header: t('billing.fee-detail:table.tableClassification'),
    cell: ({ row }) => {
      const paymentDtlCategoryName = row.original.paymentDtlCategoryName;
      if (!paymentDtlCategoryName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{paymentDtlCategoryName}</div>;
    },
  },
  {
    accessorKey: 'otherFeeName',
    header: t('billing.fee-detail:table.content'),
    cell: ({ row }) => {
      const otherFeeName = row.original.otherFeeName;
      if (!otherFeeName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{otherFeeName}</div>;
    },
  },
  {
    accessorKey: 'taxCategoryName',
    header: t('billing.fee-detail:table.taxClassification'),
    cell: ({ row }) => {
      const taxCategoryName = row.original.taxCategoryName;
      if (!taxCategoryName) return <div className="text-center text-base">-</div>;
      return <div className="text-base">{taxCategoryName}</div>;
    },
  },
  {
    accessorKey: 'amtOtherFee',
    header: t('billing.fee-detail:table.totalBillingAmount'),
    cell: ({ row }) => {
      const amtOtherFee = row.original.amtOtherFee ?? 0;
      if (amtOtherFee === 0)
        return <div className="text-right text-base">{CurrencyUtil.format(0)}</div>;
      return (
        <div className="text-right text-base font-semibold">{CurrencyUtil.format(amtOtherFee)}</div>
      );
    },
  },
];

type OtherFeeDataTableProps = {
  data: OtherFeeItemApiDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
};

const OtherFeeDataTable: React.FC<OtherFeeDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
}) => {
  const otherFeeColumns = useMemo(() => createOtherFeeColumns(), []);

  return (
    <>
      <OtherFeeDataTableEl
        data={data}
        columns={otherFeeColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </>
  );
};

export default OtherFeeDataTable;
