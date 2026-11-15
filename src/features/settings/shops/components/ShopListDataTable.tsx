import {
  Badge,
  Button,
  DataTable,
  type DataTableProps,
  DeleteIcon,
  EditIcon,
  ElementSettingIcon,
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
import { EC_SITE_CODES_WITH_API_SETTINGS } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { DEFAULT_LIMIT } from '../../../../shared/constants/ui';
import { getECMallBadge } from '../../../../shared/parts/ECMallBadge';
import { getDelivSlipIssueMethodOptionKey } from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import type { InternalShopSummaryDto } from '../dto';
import { ApiIntegrationStatusBadgeForTable } from './api-settings/ApiIntegrationStatusBadge';

const ShopListDataTableEl = (props: DataTableProps<InternalShopSummaryDto, unknown>) =>
  DataTable(props);

type ShopRow = InternalShopSummaryDto;

const createShopColumns = (
  onApiSettings: (custShopCode: string) => void,
  onDelete: (custShopCode: string) => void,
): ColumnDef<ShopRow>[] => [
  {
    accessorKey: 'custShopCode',
    header: t('setting.shops:table.header.shopId'),
    cell: ({ row }) => {
      const custShopCode = row.original.custShopCode;
      if (!custShopCode) return <div className="text-base">-</div>;
      return (
        <Link
          className="text-base text-primary hover:underline"
          to={PageDef[PageEnum.SETTINGS_SHOPS_EDIT].path}
          params={{ custShopCode }}
          preload={false}
        >
          {custShopCode}
        </Link>
      );
    },
  },
  {
    accessorKey: 'shopPlatform',
    header: t('setting.shops:table.header.shopPlatform'),
    cell: ({ row }) => {
      const custShopName = row.original.custShopName;
      const ecSiteCode = row.original.ecSiteCode;

      return (
        <div className="text-base">
          <div>{custShopName || '-'}</div>
          {ecSiteCode && (
            <div className="flex items-center gap-1.5 mt-1">
              {getECMallBadge(ecSiteCode, 'border border-gray-200 py-1.5')}
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'custShopStoreName',
    header: t('setting.shops:table.header.shopNameOnDeliveryNote'),
    cell: ({ row }) => {
      const custShopStoreName = row.original.custShopStoreName;
      if (!custShopStoreName) return <div className="text-base">-</div>;
      return <div className="text-base">{custShopStoreName}</div>;
    },
  },
  {
    accessorKey: 'optionSettings',
    header: t('setting.shops:table.header.optionSettings'),
    cell: ({ row }) => {
      const options: string[] = [];
      const shop = row.original;

      const delivSlipOptionKey = getDelivSlipIssueMethodOptionKey(shop.delivSlipIssueMethodCode);
      if (delivSlipOptionKey === 'electronic') {
        options.push('delivSlipElectronic');
      } else if (delivSlipOptionKey === 'paper') {
        options.push('delivSlipPaper');
      } else if (delivSlipOptionKey === 'none') {
        options.push('delivSlipNone');
      }

      if (shop.autoOrderBundleFlag === true) {
        options.push('autoBundling');
      }

      if (shop.giftFlagHideMoneyFlag === true) {
        options.push('hideAmount');
      }

      if (shop.optimalTransporterExchangeFlag === true) {
        options.push('optimalTransporter');
      }

      if (options.length === 0) {
        return <div className="text-base">-</div>;
      }

      return (
        <div className="flex flex-wrap gap-1">
          {options.map((option) => (
            <Badge
              key={option}
              className="rounded-full px-2 py-3 text-base border border-gray-100 bg-gray-100 text-gray-500 font-semibold"
            >
              {t(`setting.shops:table.optionSettings.${option}`)}
            </Badge>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: 'apiIntegration',
    header: t('setting.shops:table.header.apiIntegration'),
    cell: ({ row }) => {
      const ecSiteCode = row.original.ecSiteCode;
      const hasApiSettings = ecSiteCode && EC_SITE_CODES_WITH_API_SETTINGS.includes(ecSiteCode);

      if (!hasApiSettings) {
        return null;
      }

      return (
        <ApiIntegrationStatusBadgeForTable
          apiIntegrationSettingStatus={row.original.apiIntegrationSettingStatus}
        />
      );
    },
  },
  {
    id: 'actions',
    meta: {
      sticky: 'right',
      compactPadding: true,
    },
    header: () => <div className="w-full" />,
    cell: ({ row }) => {
      const ecSiteCode = row.original.ecSiteCode;
      const hasApiSettings = ecSiteCode && EC_SITE_CODES_WITH_API_SETTINGS.includes(ecSiteCode);

      return (
        <div className="w-full flex items-center justify-center">
          <div className="shop-list-row-action-button">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" className="p-1 hover:bg-gray-100 rounded-full">
                  <ViewMoreVerticalIcon className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-1 w-auto min-w-[160px]" side="left" align="end">
                <div className="space-y-1">
                  <Button
                    variant="ghost"
                    className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start"
                    asChild
                  >
                    <Link
                      to={PageDef[PageEnum.SETTINGS_SHOPS_EDIT].path}
                      params={{ custShopCode: row.original.custShopCode }}
                      preload={false}
                    >
                      <div className="flex gap-2 items-center">
                        <EditIcon className="h-4 w-4 flex-shrink-0" />
                        <span className="whitespace-nowrap">
                          {t('setting.shops:table.action.edit')}
                        </span>
                      </div>
                    </Link>
                  </Button>
                  {import.meta.env.VITE_ENABLE_API_SETTINGS !== 'false' && (
                    <Button
                      variant="ghost"
                      className="w-full py-1.5 hover:bg-gray-100 rounded text-left justify-start disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => onApiSettings(row.original.custShopCode)}
                      disabled={!hasApiSettings}
                    >
                      <div className="flex gap-2 items-center">
                        <ElementSettingIcon className="h-4 w-4 flex-shrink-0" />
                        <span className="whitespace-nowrap">
                          {t('setting.shops:table.action.apiSettings')}
                        </span>
                      </div>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                    onClick={() => onDelete(row.original.custShopCode)}
                  >
                    <div className="flex gap-2 items-center">
                      <DeleteIcon className="h-4 w-4 flex-shrink-0" />
                      <span className="whitespace-nowrap text-red-600">
                        {t('setting.shops:table.action.delete')}
                      </span>
                    </div>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      );
    },
    enableSorting: false,
  },
];

type ShopListDataTableProps = {
  data: InternalShopSummaryDto[];
  totalCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onApiSettings: (custShopCode: string) => void;
  onDelete: (custShopCode: string) => void;
};

const ShopListDataTable: React.FC<ShopListDataTableProps> = ({
  data,
  totalCount,
  currentPage,
  onPageChange,
  onApiSettings,
  onDelete,
}) => {
  const shopColumns = useMemo(
    () => createShopColumns(onApiSettings, onDelete),
    [onApiSettings, onDelete],
  );

  return (
    <div className="shop-list-table">
      <style>{`
        .shop-list-table table th:last-child,
        .shop-list-table table td:last-child {
          width: 56px;
          min-width: 56px;
          max-width: 56px;
        }
      `}</style>
      <ShopListDataTableEl
        data={data}
        columns={shopColumns}
        pageSize={DEFAULT_LIMIT}
        isServerSide={true}
        totalCount={totalCount}
        currentPage={currentPage}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default ShopListDataTable;
