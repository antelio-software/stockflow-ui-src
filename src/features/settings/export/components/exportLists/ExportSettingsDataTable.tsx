import {
  AddIcon,
  Badge,
  Button,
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
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../../shared/constants/ui';
import type { InternalExportSettingDto } from '../../dtos/dto';

const ExportSettingsDataTableEl = (props: DataTableProps<InternalExportSettingDto, unknown>) =>
  DataTable(props);

const formatExportType = (exportFormatType: string): string => {
  switch (exportFormatType) {
    case 'Order':
      return t('setting.export:table.type.order');
    case 'ItemPO':
      return t('setting.export:table.type.itemPo');
    case 'Inventory':
      return t('setting.export:table.type.inventory');
    case 'DeliveryInstruction':
      return t('setting.export:table.type.deliveryInstruction');
    default:
      return exportFormatType;
  }
};

const formatEncoding = (characterEncoding: string): string => {
  switch (characterEncoding) {
    case 'utf-8':
      return t('setting.export:table.encoding.utf8');
    case 'utf-16':
      return t('setting.export:table.encoding.utf16');
    default:
      return characterEncoding;
  }
};

const formatDelimiter = (csvSeparateType: string): string => {
  switch (csvSeparateType) {
    case 'c':
      return t('setting.export:table.delimiter.comma');
    case 't':
      return t('setting.export:table.delimiter.tab');
    default:
      return csvSeparateType;
  }
};

const createColumns = (
  onDelete: (row: InternalExportSettingDto) => void,
): ColumnDef<InternalExportSettingDto>[] => [
  {
    accessorKey: 'exportFormatType',
    header: () => <span className="text-gray-500">{t('setting.export:table.header.type')}</span>,
    cell: ({ row }) => (
      <span className="text-base text-gray-600">
        {formatExportType(row.original.exportFormatType)}
      </span>
    ),
  },
  {
    accessorKey: 'exportFormatName',
    header: () => (
      <span className="text-gray-500">{t('setting.export:table.header.formatName')}</span>
    ),
    cell: ({ row }) => {
      const exportFormatID = row.original.exportFormatID;
      const exportFormatName = row.original.exportFormatName;
      if (!exportFormatID) return <span className="text-base text-gray-600">-</span>;
      return (
        <Link
          className="text-base text-primary hover:underline"
          to={PageDef[PageEnum.SETTINGS_EXPORT_EDIT].path}
          params={{ exportFormatID }}
          preload={false}
        >
          {exportFormatName || '-'}
        </Link>
      );
    },
  },
  {
    accessorKey: 'characterEncoding',
    header: () => (
      <span className="text-gray-500">{t('setting.export:table.header.encoding')}</span>
    ),
    cell: ({ row }) => (
      <Badge className="rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 text-base">
        {formatEncoding(row.original.characterEncoding)}
      </Badge>
    ),
  },
  {
    accessorKey: 'csvSeparateType',
    header: () => (
      <span className="text-gray-500">{t('setting.export:table.header.delimiter')}</span>
    ),
    cell: ({ row }) => (
      <Badge className="rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 text-base">
        {formatDelimiter(row.original.csvSeparateType)}
      </Badge>
    ),
  },
  {
    accessorKey: 'systemMemo',
    header: () => <span className="text-gray-500">{t('setting.export:table.header.memo')}</span>,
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
      <div className="export-settings-row-action-button w-full flex items-center justify-center">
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
                  to={PageDef[PageEnum.SETTINGS_EXPORT_EDIT].path}
                  params={{ exportFormatID: row.original.exportFormatID }}
                  preload={false}
                >
                  <div className="flex gap-2 items-center">
                    <EditIcon className="h-4 w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      {t('setting.export:table.action.edit')}
                    </span>
                  </div>
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                onClick={() => onDelete(row.original)}
              >
                <div className="flex gap-2 items-center">
                  <DeleteIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="whitespace-nowrap text-red-600">
                    {t('setting.export:table.action.delete')}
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

type ExportSettingsDataTableProps = {
  data: InternalExportSettingDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onDelete: (row: InternalExportSettingDto) => void;
};

const ExportSettingsDataTable: React.FC<ExportSettingsDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onDelete,
}) => {
  const columns = useMemo(() => createColumns(onDelete), [onDelete]);
  const lastColumnWidthClass =
    '[&_th:last-child]:w-[56px] [&_th:last-child]:min-w-[56px] [&_th:last-child]:max-w-[56px] [&_td:last-child]:w-[56px] [&_td:last-child]:min-w-[56px] [&_td:last-child]:max-w-[56px]';

  return (
    <div className={`export-settings-table ${lastColumnWidthClass}`}>
      <ExportSettingsDataTableEl
        data={data}
        columns={columns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
        toolbarContent={
          <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-base text-gray-800">
              {t('setting.export:table.toolbar.totalCount', { total: totalCount })}
            </div>
            <Button size="sm" asChild className="h-9 px-3 max-md:w-full">
              <Link to={PageDef[PageEnum.SETTINGS_EXPORT_CREATE].path} preload={false}>
                <AddIcon className="mr-2 h-4 w-4" />
                {t('setting.export:table.toolbar.create')}
              </Link>
            </Button>
          </div>
        }
      />
    </div>
  );
};

export default ExportSettingsDataTable;
