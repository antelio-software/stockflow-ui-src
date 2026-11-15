import {
  ArrowCrossIcon,
  Button,
  CloseIcon,
  EditIcon,
  HintCircleFilledIcon,
  HintCircleIcon,
  LogoutIcon,
  PersonMaleIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ViewMenuIcon,
  toast,
} from '@acme/design-system';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { useAuth } from '../../../features/auth/hooks';
import { useAuthStore } from '../../../features/auth/store';
import { HintTooltipByKey } from '../../../shared/parts/HintTooltipByKey';
import { DateUtil } from '../../../utils/dateUtil';
import { PageDef, PageEnum, PageTitleLabels, getPageDefFromPath } from '../../constants/pageDef';
import { MAKESHOP_URL } from '../../constants/ui';
import { useUiStore } from '../store';

const PAGE_TITLE_HINT_KEY_MAP: Partial<Record<PageEnum, string>> = {
  [PageEnum.API_LOGS]: 'apiLogs.pageTitle',
  [PageEnum.ITEMS]: 'itemList.pageTitle',
  [PageEnum.ITEM_UPDATE]: 'itemUpdate.pageTitle',
  [PageEnum.ITEM_CREATE]: 'itemCreate.pageTitle',
  [PageEnum.ITEM_IMPORT_CREATE]: 'itemImport.pageTitle',
  [PageEnum.ITEM_IMPORT_UPDATE]: 'itemImport.pageTitle',
  [PageEnum.ITEM_MAP_LIST]: 'itemMapList.pageTitle',
  [PageEnum.ITEM_MAP_CREATE]: 'itemMapCreate.pageTitle',
  [PageEnum.ARRIVALS_PLAN]: 'arrivalsPlan.pageTitle',
  [PageEnum.ARRIVALS_PLAN_UPDATE]: 'arrivalsPlanUpdate.pageTitle',
  [PageEnum.ARRIVALS_CREATE]: 'arrivalsCreate.pageTitle',
  [PageEnum.ARRIVALS_HISTORY]: 'arrivalsHistory.pageTitle',
  [PageEnum.ARRIVALS_IMPORT_CREATE]: 'arrivalsImport.pageTitle',
  [PageEnum.ORDERS]: 'orderList.pageTitle',
  [PageEnum.ORDER_UPDATE]: 'orderUpdate.pageTitle',
  [PageEnum.ORDER_CREATE]: 'orderCreate.pageTitle',
  [PageEnum.ORDER_IMPORT_CREATE]: 'orderImport.pageTitle',
  [PageEnum.ORDER_IMPORT_HISTORY]: 'orderImport.pageTitle',
  [PageEnum.ORDER_INCLUDING_CREATE]: 'orderIncluding.pageTitle',
  [PageEnum.ORDER_SHIPPED_LIST]: 'orderShippedList.pageTitle',
  [PageEnum.ORDER_SHIPPED_DETAIL]: 'orderShippedDetail.pageTitle',
  [PageEnum.ORDER_IMPORT_RESULT]: 'orderImportResult.pageTitle',
  [PageEnum.DELIVERIES]: 'deliveryList.pageTitle',
  [PageEnum.DELIVERY_UPDATE]: 'deliveryUpdate.pageTitle',
  [PageEnum.DELIVERY_CREATE]: 'deliveryCreate.pageTitle',
  [PageEnum.DELIVERY_IMPORT_CREATE]: 'deliveryImport.pageTitle',
  [PageEnum.INVENTORY]: 'inventoryList.pageTitle',
  [PageEnum.INVENTORY_SPECIFIC_TIME]: 'inventorySpecificTime.pageTitle',
  [PageEnum.RETURNS]: 'returnList.pageTitle',
  [PageEnum.BILLINGS]: 'billingList.pageTitle',
  [PageEnum.BILLING_ON_DELIVERY]: 'billingOnDelivery.pageTitle',
  [PageEnum.BILLING_INVOICE_DETAIL]: 'billingInvoiceDetail.pageTitle',
  [PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL]: 'billingFeeDetailOperationFeeB2C.pageTitle',
  [PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL]: 'billingFeeDetailOperationFeeB2B.pageTitle',
  [PageEnum.BILLING_STORAGE_FEE_DETAIL]: 'billingFeeDetailStorageFee.pageTitle',
  [PageEnum.BILLING_INBOUND_FEE_DETAIL]: 'billingFeeDetailInboundFee.pageTitle',
  [PageEnum.BILLING_OPTION_FEE_DETAIL]: 'billingFeeDetailOptionFee.pageTitle',
  [PageEnum.BILLING_RETURN_FEE_DETAIL]: 'billingFeeDetailReturnFee.pageTitle',
  [PageEnum.BILLING_OTHER_FEE_DETAIL]: 'billingFeeDetailOtherFee.pageTitle',
  [PageEnum.SETTINGS_PROFILE]: 'settingProfile.pageTitle',
  [PageEnum.SETTINGS_CHANGE_PASSWORD]: 'settingChangePassword.pageTitle',
  [PageEnum.SETTINGS_SHOPS]: 'settingShops.pageTitle',
  [PageEnum.SETTINGS_SHOPS_CREATE]: 'settingShopCreate.pageTitle',
  [PageEnum.SETTINGS_SHOPS_EDIT]: 'settingShopsEdit.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_SHOPIFY]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_BASE]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_TEMU]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_CROSS_MALL]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_EC_CUBE]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_SHOPSERVE]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_FUTURESHOP]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_YAHOO]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_RAKUTEN]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_QOO10]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_MAKESHOP]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_SHOPS_API_ECFORCE]: 'settingShopApiSettings.pageTitle',
  [PageEnum.SETTINGS_DELIVERIES]: 'settingDeliveries.pageTitle',
  [PageEnum.SETTINGS_DELIVERIES_CREATE]: 'settingDeliveries.pageTitle',
  [PageEnum.SETTINGS_DELIVERIES_EDIT]: 'settingDeliveriesEdit.pageTitle',
  [PageEnum.SETTINGS_DELIVERIES_BULK]: 'settingDeliveries.pageTitle',
  [PageEnum.SETTINGS_BLACKLISTS]: 'settingBlacklists.pageTitle',
  [PageEnum.SETTINGS_BLACKLISTS_CREATE]: 'settingBlacklists.pageTitle',
  [PageEnum.SETTINGS_BLACKLISTS_BULK]: 'settingBlacklists.pageTitle',
  [PageEnum.SETTINGS_DELIVERY_METHODS]: 'settingDeliveryMethods.pageTitle',
  [PageEnum.SETTINGS_DELIVERY_METHODS_CREATE]: 'settingDeliveryMethods.pageTitle',
  [PageEnum.SETTINGS_DELIVERY_TIMES]: 'settingDeliveryTimes.pageTitle',
  [PageEnum.SETTINGS_DELIVERY_TIMES_CREATE]: 'settingDeliveryTimes.pageTitle',
  [PageEnum.SETTINGS_PAYMENT_METHODS]: 'settingPaymentMethods.pageTitle',
  [PageEnum.SETTINGS_PAYMENT_METHODS_CREATE]: 'settingPaymentMethods.pageTitle',
  [PageEnum.SETTINGS_ORDER_TRIGGERS]: 'settingOrderTriggers.pageTitle',
  [PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE]: 'settingOrderTriggers.pageTitle',
  [PageEnum.SETTINGS_ORDER_TRIGGER_EDIT]: 'settingOrderTriggersEdit.pageTitle',
  [PageEnum.SETTINGS_IMPORT]: 'settingImport.pageTitle',
  [PageEnum.SETTINGS_IMPORT_EDIT]: 'settingImportEdit.pageTitle',
  [PageEnum.SETTINGS_EXPORT]: 'settingExport.pageTitle',
  [PageEnum.SETTINGS_EXPORT_CREATE]: 'settingExportEdit.pageTitle',
  [PageEnum.SETTINGS_EXPORT_EDIT]: 'settingExportEdit.pageTitle',
};

const extractPathParams = (pathPattern: string, currentPath: string): Record<string, string> => {
  const pathParts = currentPath.split('/');
  const defParts = pathPattern.split('/');

  if (pathParts.length !== defParts.length) {
    return {};
  }

  return defParts.reduce<Record<string, string>>((acc, defPart, index) => {
    if (defPart.startsWith('$')) {
      acc[defPart.slice(1)] = pathParts[index] ?? '';
    }
    return acc;
  }, {});
};

const buildPathFromPattern = (
  pathPattern: string,
  params: Record<string, string>,
): string | null => {
  let unresolved = false;

  const resolvedPath = pathPattern.replace(/\$([A-Za-z0-9_]+)/g, (_, paramKey: string) => {
    const value = params[paramKey];
    if (!value) {
      unresolved = true;
      return '';
    }
    return value;
  });

  return unresolved ? null : resolvedPath;
};

const Header: React.FC = () => {
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const pageDef = getPageDefFromPath(currentPath);
  const currentPathParams = pageDef ? extractPathParams(pageDef.path, currentPath) : {};
  const currentPageEnum = (Object.values(PageEnum) as PageEnum[]).find((pageEnum) => {
    const definition = PageDef[pageEnum];
    if (!definition) {
      return false;
    }
    if (definition.path === currentPath) {
      return true;
    }
    const pathParts = currentPath.split('/');
    const defParts = definition.path.split('/');
    if (pathParts.length !== defParts.length) {
      return false;
    }
    return defParts.every((defPart, index) => {
      return defPart.startsWith('$') || defPart === pathParts[index];
    });
  });
  const pageTitleHintKey = currentPageEnum ? PAGE_TITLE_HINT_KEY_MAP[currentPageEnum] : undefined;
  const { setHelpSidebarOpen } = useUiStore();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const { companyName } = useAuth();
  const allianceNo = useAuthStore((state) => state.allianceNo);
  const initial = companyName?.charAt(0) || '';

  return (
    <header className="flex items-center justify-between px-10 max-md:px-4">
      <div>
        {pageDef?.meta?.breadcrumbs && (
          <nav aria-label="breadcrumb" className="w-full text-sm text-gray-600">
            {pageDef.meta.breadcrumbs.map((breadcrumb, index) => {
              const titleKey = PageTitleLabels[breadcrumb];
              const breadcrumbKey = titleKey.replace(':title', ':breadcrumb');
              const label = t(breadcrumbKey, { defaultValue: t(titleKey) });
              const breadcrumbPath = buildPathFromPattern(
                PageDef[breadcrumb].path,
                currentPathParams,
              );

              return (
                <span key={breadcrumb} className="inline-block text-gray-500">
                  {index < (pageDef.meta?.breadcrumbs?.length ?? 0) - 1 && breadcrumbPath ? (
                    <Link
                      to={breadcrumbPath}
                      className="text-gray-500 hover:text-gray-700 hover:underline transition-colors"
                    >
                      {label}
                    </Link>
                  ) : (
                    <span>{label}</span>
                  )}
                  {index < (pageDef.meta?.breadcrumbs?.length ?? 0) - 1 && (
                    <span className="mx-2" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
        )}
        {pageDef?.title && pageDef.path !== PageDef[PageEnum.DASHBOARD].path && (
          <h1 className="text-xl mt-2 font-semibold text-gray-800 flex items-center gap-2">
            {(pageDef.path?.includes('operation-fee-b2c') ||
              pageDef.path === PageDef[PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL].path) && (
              <div
                className="inline-flex items-center justify-center px-2 py-0.5 rounded-full border-2 text-sm font-bold"
                style={{ borderColor: '#00ACCF', color: '#00ACCF' }}
              >
                toC
              </div>
            )}
            {(pageDef.path?.includes('operation-fee-b2b') ||
              pageDef.path === PageDef[PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL].path ||
              pageDef.path === PageDef[PageEnum.DELIVERY_UPDATE].path) && (
              <div
                className="inline-flex items-center justify-center px-2 py-0.5 rounded-full border-2 text-sm font-bold"
                style={{ borderColor: '#3A8BD5', color: '#3A8BD5' }}
              >
                toB
              </div>
            )}
            <span>
              {pageDef.path === PageDef[PageEnum.BILLING_ON_DELIVERY_DETAIL].path &&
              router.location.pathname.includes('/billings/on-delivery/')
                ? (() => {
                    const yearMonthMatch = router.location.pathname.match(
                      /\/billings\/on-delivery\/(\d{4}-\d{2})/,
                    );
                    if (yearMonthMatch) {
                      const yearMonth = yearMonthMatch[1];
                      const formatted = DateUtil.formatYearMonth(yearMonth);
                      return formatted ? `${formatted}min ${t(pageDef.title)}` : t(pageDef.title);
                    }
                    return t(pageDef.title);
                  })()
                : t(pageDef.title)}
            </span>
            {pageTitleHintKey && <HintTooltipByKey hintKey={pageTitleHintKey} />}
            {router.location.pathname.includes('item-map-create') && (
              <HintCircleFilledIcon className="h-4 w-4 text-gray-500 flex-shrink-0" />
            )}
          </h1>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {allianceNo === '110' && (
          <a
            href={MAKESHOP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-white hover:bg-white"
            aria-label="makeshop"
          >
            <img src="/ms-logo-typeC.svg" alt="makeshop" className="h-7 w-auto" />
          </a>
        )}
        <Button
          variant="outline"
          onClick={() => setHelpSidebarOpen(true)}
          className="h-12 w-12 rounded-full hover:bg-gray-100 border-0"
        >
          <HintCircleIcon style={{ width: '20px', height: '20px' }} className="text-gray-600" />
        </Button>
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-12 rounded-full hover:bg-gray-100 border-0">
              <span className="text-md font-semibold text-gray-700 bg-gray-300 text-white rounded-full w-8 h-8 flex items-center justify-center">
                {initial}
              </span>
              {isPopoverOpen ? <CloseIcon /> : <ViewMenuIcon />}
            </Button>
          </PopoverTrigger>
          <AccountMenuPopoverContent onRequestClose={() => setIsPopoverOpen(false)} />
        </Popover>
      </div>
    </header>
  );
};
export default Header;

type AccountMenuPopoverContentProps = {
  onRequestClose: () => void;
};

const AccountMenuPopoverContent: React.FC<AccountMenuPopoverContentProps> = ({
  onRequestClose,
}) => {
  const navigate = useNavigate();
  const { companyCode, companyName, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const initial = companyName?.charAt(0) || '';

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success(t('common:logout.successMessage'));
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error(t('common:logout.errorMessage'));
    } finally {
      setIsLoggingOut(false);
      onRequestClose();
      navigate({ to: PageDef[PageEnum.LOGIN].path });
    }
  };

  return (
    <PopoverContent className="py-6 w-80 border-0 shadow-xl rounded-xl -mr-7 sm:mr-0" align="end">
      {/* User Info Section */}
      <div className="relative flex items-center gap-4 pb-6 after:absolute after:bottom-0 after:left-[-16px] after:right-[-16px] after:h-px after:bg-gray-200">
        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
          <span className="text-lg font-semibold text-white">{initial}</span>
        </div>
        <div>
          <div className="font-semibold text-gray-800">{companyName}</div>
          <div className="text-sm text-gray-500">
            {t('common:companyCode')}: {companyCode}
          </div>
        </div>
      </div>

      {/* Account Menu Section */}
      <div className="mt-6">
        <div className="text-sm text-gray-500 mb-3">{t('common:header.accountMenu')}</div>
        <div className="space-y-2">
          <Button
            variant="text"
            asChild
            className="rounded-none w-full gap-3 px-3 py-2 hover:bg-gray-100 text-left justify-start"
          >
            <Link
              to={PageDef[PageEnum.SETTINGS_PROFILE].path}
              preload={false}
              onClick={onRequestClose}
            >
              <PersonMaleIcon className="w-6 h-6 text-gray-700" />
              <span className="text-gray-800">{t('common:header.basicInfo')}</span>
            </Link>
          </Button>

          <Button
            variant="text"
            asChild
            className="rounded-none w-full gap-3 px-3 py-2 hover:bg-gray-100 text-left justify-start"
          >
            <Link
              to={PageDef[PageEnum.SETTINGS_PROFILE].path}
              preload={false}
              onClick={onRequestClose}
            >
              <ArrowCrossIcon className="w-6 h-6 text-gray-700" />
              <span className="text-gray-800">{t('common:header.switchAccount')}</span>
            </Link>
          </Button>

          <Button
            variant="text"
            asChild
            className="rounded-none w-full gap-3 px-3 py-2 hover:bg-gray-100 text-left justify-start"
          >
            <Link
              to={PageDef[PageEnum.SETTINGS_CHANGE_PASSWORD].path}
              preload={false}
              onClick={onRequestClose}
            >
              <EditIcon className="w-6 h-6 text-gray-700" />
              <span className="text-gray-800">{t('setting.change-password:title')}</span>
            </Link>
          </Button>

          <Button
            variant="text"
            className="rounded-none w-full gap-3 px-3 py-2 hover:bg-gray-100 text-left justify-start"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogoutIcon className="w-6 h-6 text-gray-700" />
            <span className="text-gray-800">
              {isLoggingOut ? t('common:processing') : t('common:header.signout')}
            </span>
          </Button>
        </div>
      </div>
    </PopoverContent>
  );
};
