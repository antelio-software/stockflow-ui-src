import { DataTable, type DataTableProps } from '@acme/design-system';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { DateUtil } from '../../../../utils/dateUtil';
import type { StorageFeeDetailDto, StorageFeeItemApiDto } from '../../dtos/invoice-dto';

const storageFeeAmountFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'JPY',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const formatStorageFeeAmount = (value: number): string => {
  return storageFeeAmountFormatter.format(value);
};

const isFirstOfMonthStockRow = (row: StorageFeeItemApiDto): boolean => {
  const parsed = new Date(row.dateStock);
  return Number.isNaN(parsed.getTime());
};

const StorageFeeDataTableEl = (props: DataTableProps<StorageFeeItemApiDto, unknown>) =>
  DataTable(props);

type StorageFeeRow = StorageFeeItemApiDto;

const createStorageFeeColumns = (): ColumnDef<StorageFeeRow>[] => [
  {
    accessorKey: 'dateStock',
    header: t('billing.fee-detail:table.dateStock'),
    cell: ({ row }) => {
      const dateStock = row.original.dateStock;
      if (!dateStock) return <div className="text-center text-base">-</div>;
      const parsed = new Date(dateStock);
      const isValidDate = !Number.isNaN(parsed.getTime());
      if (!isValidDate) {
        return <div className="text-base font-medium">{dateStock}</div>;
      }
      const formatted = DateUtil.formatDateToYYYYMMDD(parsed);
      return <div className="text-base font-medium">{formatted || dateStock}</div>;
    },
  },
  {
    accessorKey: 'storageStockCount',
    header: t('billing.fee-detail:table.storageStockCount'),
    cell: ({ row }) => {
      const storageStockCount = row.original.storageStockCount ?? 0;
      if (storageStockCount === 0) return <div className="text-center text-base">-</div>;
      return (
        <div className="text-right text-base">
          {storageStockCount.toLocaleString(undefined, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}
        </div>
      );
    },
  },
  {
    accessorKey: 'qtyStock',
    header: t('billing.fee-detail:table.qtyStock'),
    cell: ({ row }) => {
      const qtyStock = row.original.qtyStock ?? 0;
      if (qtyStock === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return <div className="text-right text-base">0</div>;
      }
      return <div className="text-right text-base">{qtyStock.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'qtyFlyer',
    header: t('billing.fee-detail:table.qtyFlyer'),
    cell: ({ row }) => {
      const qtyFlyer = row.original.qtyFlyer ?? 0;
      if (qtyFlyer === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return <div className="text-right text-base">0</div>;
      }
      return <div className="text-right text-base">{qtyFlyer.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'qtyMaterialBig',
    header: t('billing.fee-detail:table.qtyMaterialBig'),
    cell: ({ row }) => {
      const qtyMaterialBig = row.original.qtyMaterialBig ?? 0;
      if (qtyMaterialBig === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return <div className="text-right text-base">0</div>;
      }
      return <div className="text-right text-base">{qtyMaterialBig.toLocaleString()}</div>;
    },
  },
  {
    accessorKey: 'amtItemCharge',
    header: t('billing.fee-detail:table.amtItemCharge'),
    cell: ({ row }) => {
      const amtItemCharge = row.original.amtItemCharge ?? 0;
      if (amtItemCharge === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return <div className="text-right text-base">{formatStorageFeeAmount(0)}</div>;
      }
      return <div className="text-right text-base">{formatStorageFeeAmount(amtItemCharge)}</div>;
    },
  },
  {
    accessorKey: 'amtFlyerCharge',
    header: t('billing.fee-detail:table.amtFlyerCharge'),
    cell: ({ row }) => {
      const amtFlyerCharge = row.original.amtFlyerCharge ?? 0;
      if (amtFlyerCharge === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return <div className="text-right text-base">{formatStorageFeeAmount(0)}</div>;
      }
      return <div className="text-right text-base">{formatStorageFeeAmount(amtFlyerCharge)}</div>;
    },
  },
  {
    accessorKey: 'amtMaterialCharge',
    header: t('billing.fee-detail:table.amtMaterialCharge'),
    cell: ({ row }) => {
      const amtMaterialCharge = row.original.amtMaterialCharge ?? 0;
      if (amtMaterialCharge === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return <div className="text-right text-base">{formatStorageFeeAmount(0)}</div>;
      }
      return (
        <div className="text-right text-base">{formatStorageFeeAmount(amtMaterialCharge)}</div>
      );
    },
  },
  {
    accessorKey: 'amtStorage',
    header: t('billing.fee-detail:table.amtStorage'),
    cell: ({ row }) => {
      const amtStorage = row.original.amtStorage ?? 0;
      if (amtStorage === 0) {
        if (isFirstOfMonthStockRow(row.original))
          return <div className="text-center text-base">-</div>;
        return (
          <div className="text-right text-base font-semibold">{formatStorageFeeAmount(0)}</div>
        );
      }
      return (
        <div className="text-right text-base font-semibold">
          {formatStorageFeeAmount(amtStorage)}
        </div>
      );
    },
  },
];

type StorageFeeDataTableProps = {
  data: StorageFeeItemApiDto[];
  totalCount: number;
  firstOfMonthStock: StorageFeeDetailDto['firstOfMonthStock'];
  currentPage: number;
  onPageChange: (page: number) => void;
};

const StorageFeeDataTable: React.FC<StorageFeeDataTableProps> = ({
  data,
  totalCount,
  firstOfMonthStock,
  currentPage,
  onPageChange,
}) => {
  const storageFeeColumns = useMemo(() => createStorageFeeColumns(), []);

  const tableData = useMemo(() => {
    if (!firstOfMonthStock) return data;
    const firstRow: StorageFeeItemApiDto = {
      dateStock: t('billing.fee-detail:storageFee.firstOfMonthStock'),
      storageStockCount: firstOfMonthStock.storageStockCount ?? 0,
      qtyStock: firstOfMonthStock.qtyStock ?? 0,
      qtyFlyer: 0,
      qtyMaterialBig: 0,
      amtItemCharge: 0,
      amtFlyerCharge: 0,
      amtMaterialCharge: 0,
      amtStorage: 0,
    };
    return [firstRow, ...data];
  }, [data, firstOfMonthStock]);

  return (
    <StorageFeeDataTableEl
      data={tableData}
      columns={storageFeeColumns}
      pageSize={DEFAULT_LIMIT}
      isServerSide={true}
      totalCount={totalCount + (firstOfMonthStock ? 1 : 0)}
      currentPage={currentPage}
      onPageChange={onPageChange}
    />
  );
};

export default StorageFeeDataTable;
