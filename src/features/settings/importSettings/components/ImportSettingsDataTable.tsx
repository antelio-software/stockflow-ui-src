import {
  Badge,
  Button,
  ClipboardAddIcon,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  EditIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMoreVerticalIcon,
} from '@acme/design-system';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import type { InternalImportSettingDto } from '../dto';

const ImportSettingsDataTableEl = (props: DataTableProps<InternalImportSettingDto, unknown>) =>
  DataTable(props);

type ImportSettingRow = InternalImportSettingDto;

const formatDelimiter = (csvSeparateType: string): string => {
  switch (csvSeparateType) {
    case 'c':
      return t('setting.import:table.delimiter.comma');
    case 't':
      return t('setting.import:table.delimiter.tab');
    default:
      return csvSeparateType;
  }
};

const createImportSettingsColumns = (
  onCopy: (importFormatID: string) => void,
  onDelete: (importFormatID: string) => void,
): ColumnDef<ImportSettingRow>[] => [
  {
    accessorKey: 'shop',
    header: t('setting.import:table.header.shop'),
    cell: ({ row }) => {
      const custShopName = row.original.custShopName;
      const ecSiteCode = row.original.ecSiteCode;

      return (
        <div className="text-base">
          <div>{custShopName || '-'}</div>
          {ecSiteCode && (
            <div className="flex items-center gap-1.5 mt-1">{getECMallBadge(ecSiteCode)}</div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'importFormatname',
    header: t('setting.import:table.header.formatName'),
    cell: ({ row }) => {
      const formatName = row.original.importFormatname;
      const importFormatID = row.original.importFormatID;
      if (!importFormatID) return <div className="text-base">-</div>;
      return (
        <Link
          className="text-base text-primary hover:underline"
          to={PageDef[PageEnum.SETTINGS_IMPORT_EDIT].path}
          params={{ importFormatID }}
          preload={false}
        >
          {formatName || '-'}
        </Link>
      );
    },
  },
  {
    accessorKey: 'csvSeparateType',
    header: t('setting.import:table.header.delimiter'),
    cell: ({ row }) => {
      const delimiter = formatDelimiter(row.original.csvSeparateType);
      return (
        <Badge className="rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 text-base">
          {delimiter}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'options',
    header: t('setting.import:table.header.options'),
    cell: ({ row }) => {
      const options: React.ReactNode[] = [];
      if (row.original.headerColumnTextFlag) {
        options.push(
          <Badge
            key="header"
            className="rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 text-base"
          >
            {t('setting.import:table.options.headerRecord')}
          </Badge>,
        );
      }
      if (row.original.sameSKUImportFlag) {
        options.push(
          <Badge
            key="sameSKU"
            className="rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 text-base"
          >
            {t('setting.import:table.options.sameSKU')}
          </Badge>,
        );
      }
      return (
        <div className="flex items-center gap-2">
          {options.length > 0 ? (
            <div className="flex flex-wrap gap-1">{options}</div>
          ) : (
            <span className="text-base text-gray-500">-</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'systemMemo',
    header: t('setting.import:table.header.memo'),
    cell: ({ row }) => (
      <div className="min-w-40 text-base text-gray-700">{row.original.systemMemo || '-'}</div>
    ),
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: () => <div className="w-14 min-w-[56px] max-w-[56px]" />,
    cell: ({ row }) => (
      <div className="import-settings-list-row-action-button w-full flex items-center justify-center">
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
                  to={PageDef[PageEnum.SETTINGS_IMPORT_EDIT].path}
                  params={{ importFormatID: row.original.importFormatID }}
                  preload={false}
                >
                  <div className="flex gap-2 items-center">
                    <EditIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      {t('setting.import:table.action.edit')}
                    </span>
                  </div>
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                onClick={() => onCopy(row.original.importFormatID)}
              >
                <div className="flex gap-2 items-center">
                  <ClipboardAddIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="whitespace-nowrap">{t('setting.import:table.action.copy')}</span>
                </div>
              </Button>
              <Button
                variant="ghost"
                className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                onClick={() => onDelete(row.original.importFormatID)}
              >
                <div className="flex gap-2 items-center">
                  <DeleteIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="whitespace-nowrap text-red-600">
                    {t('setting.import:table.action.delete')}
                  </span>
                </div>
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    ),
    enableSorting: false,
  },
];

type ImportSettingsDataTableProps = {
  data: InternalImportSettingDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onCopy: (importFormatID: string) => void;
  onDelete: (importFormatID: string) => void;
};

const ImportSettingsDataTable: React.FC<ImportSettingsDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onCopy,
  onDelete,
}) => {
  const columns = useMemo(() => createImportSettingsColumns(onCopy, onDelete), [onCopy, onDelete]);
  const lastColumnWidthClass =
    '[&_th:last-child]:w-[56px] [&_th:last-child]:min-w-[56px] [&_th:last-child]:max-w-[56px] [&_td:last-child]:w-[56px] [&_td:last-child]:min-w-[56px] [&_td:last-child]:max-w-[56px]';

  return (
    <div className={`import-settings-table ${lastColumnWidthClass}`}>
      <ImportSettingsDataTableEl
        data={data}
        columns={columns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default ImportSettingsDataTable;
