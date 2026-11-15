import {
  ArrowBranchIcon,
  BoxAttachIcon,
  BoxDeliveryIcon,
  BoxPalletAddIcon,
  BoxPalletCheckIcon,
  BoxPalletIcon,
  BoxRestockIcon,
  BoxReturnIcon,
  BoxStockIcon,
  BoxUnsealedIcon,
  Button,
  CalendarAvailableIcon,
  Card,
  CardContent,
  ClipboardAddIcon,
  ClipboardDeleteIcon,
  ClipboardListIcon,
  ClockIcon,
  CloseIcon,
  DockOrderIcon,
  DockStockInIcon,
  DownloadIcon,
  ElementSettingIcon,
  FacilityShopIcon,
  FileReportAddIcon,
  FileReportIcon,
  HandOverBoxIcon,
  HandOverCircleIcon,
  HistoryIcon,
  InvoiceIcon,
  LocationDotIcon,
  PersonMaleIcon,
  SecurityUnlockIcon,
  TruckIcon,
  UploadIcon,
  ViewDashboardIcon,
} from '@acme/design-system';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import iconPath from '../../../assets/icon.svg';
import { useAuthStore } from '../../../features/auth/store';
import { useProfileQuery } from '../../../features/settings/profile/hooks';
import { HintTooltipByKey } from '../../../shared/parts/HintTooltipByKey';
import { PageDef, PageEnum } from '../../constants/pageDef';
import {
  type ChildMenuItem,
  type ParentMenuItem,
  type ParentPageType,
  getParentPageFromPage,
  getSettingsMenuData,
  getSideMenuData,
} from '../../constants/ui';
import { useUiStore } from '../store';
import { isEnvBannerVisible } from './EnvironmentBanner';

const NAVIGATION_MENU_HINT_KEY_MAP: Partial<Record<PageEnum, string>> = {
  [PageEnum.ITEMS]: 'navigationMenu.items',
  [PageEnum.ARRIVALS_PLAN]: 'navigationMenu.arrivals',
  [PageEnum.ORDERS]: 'navigationMenu.orders',
  [PageEnum.DELIVERIES]: 'navigationMenu.deliveries',
  [PageEnum.INVENTORY]: 'navigationMenu.inventory',
  [PageEnum.RETURNS]: 'navigationMenu.returns',
  [PageEnum.BILLINGS]: 'navigationMenu.billings',
  [PageEnum.SETTINGS]: 'navigationMenu.settings',
};

export default function LeftMenuSidebar() {
  const { menuSidebar, setMenuSidebarOpen, setCurrentParentPage } = useUiStore();
  const { isOpen, currentParentPage } = menuSidebar;
  const [menuChildren, setMenuChildren] = React.useState<ChildMenuItem[]>([]);
  const [childrenMenuTitle, setChildrenMenuTitle] = React.useState<string>('');
  const leftSidebarRef = React.useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const { t } = useTranslation();
  const allianceNo = useAuthStore((state) => state.allianceNo);
  const { data: profileData } = useProfileQuery();
  const isDeliveryManageEnabled = profileData?.deliveryManageFlag ?? true;
  const isBillingVisible = allianceNo !== '120';
  const hasBanner = isEnvBannerVisible();
  const settingsMenuData = React.useMemo(() => {
    const settingsMenu = getSettingsMenuData(t);
    if (isDeliveryManageEnabled) {
      return settingsMenu;
    }
    return {
      ...settingsMenu,
      children: settingsMenu.children?.filter(
        (child) => child.page !== PageEnum.SETTINGS_DELIVERIES,
      ),
    };
  }, [isDeliveryManageEnabled, t]);
  const sideMenuData = React.useMemo(() => {
    let sideMenu = getSideMenuData(t);
    if (!isDeliveryManageEnabled) {
      sideMenu = sideMenu.filter((item) => item.page !== PageEnum.DELIVERIES);
    }
    if (!isBillingVisible) {
      sideMenu = sideMenu.filter((item) => item.page !== PageEnum.BILLINGS);
    }
    return sideMenu;
  }, [isBillingVisible, isDeliveryManageEnabled, t]);

  // Derive active parent page from current route (for initial load/reload only)
  const routeBasedParentPage = React.useMemo(() => {
    // Find the PageEnum that matches the current path
    const currentPage = (Object.values(PageEnum) as PageEnum[]).find((pageEnum) => {
      const pageDef = PageDef[pageEnum];
      if (!pageDef) return false;

      // Exact match
      if (pageDef.path === currentPath) {
        return true;
      }

      // Check for dynamic route match (e.g., /items/update/$itemNo)
      const pathParts = currentPath.split('/');
      const defParts = pageDef.path.split('/');

      if (pathParts.length !== defParts.length) {
        return false;
      }

      return defParts.every((defPart: string, index: number) => {
        return defPart.startsWith('$') || defPart === pathParts[index];
      });
    });

    if (!currentPage) {
      return PageEnum.DASHBOARD;
    }

    return getParentPageFromPage(currentPage);
  }, [currentPath]);

  // Initialize store from route only on mount/reload (not on every route change)
  // This ensures that on page reload, the active state matches the current route
  const isInitialMount = React.useRef(true);
  React.useEffect(() => {
    if (isInitialMount.current) {
      // On initial mount/reload, sync store with route
      setCurrentParentPage(routeBasedParentPage);
      isInitialMount.current = false;
    }
  }, [routeBasedParentPage, setCurrentParentPage]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!leftSidebarRef.current?.contains(event.target as Node)) {
        setMenuSidebarOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuSidebarOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, setMenuSidebarOpen]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }

    const matchedParent =
      sideMenuData.find((item) => item.page === currentParentPage) ??
      (currentParentPage === settingsMenuData.page ? settingsMenuData : null);

    if (matchedParent?.children) {
      setChildrenMenuTitle(matchedParent.childMenuTitle || '');
      setMenuChildren(matchedParent.children);
    }
  }, [currentParentPage, isOpen, settingsMenuData, sideMenuData]);

  const getSidebarIconComponent = (iconName: ParentPageType) => {
    const iconMap: Record<ParentPageType, React.ReactNode> = {
      [PageEnum.DASHBOARD]: <ViewDashboardIcon size={20} />,
      [PageEnum.ITEMS]: <HandOverBoxIcon size={20} />,
      [PageEnum.ARRIVALS_PLAN]: <DockStockInIcon size={20} />,
      [PageEnum.ORDERS]: <DockOrderIcon size={20} />,
      [PageEnum.DELIVERIES]: <DockStockInIcon size={20} />,
      [PageEnum.INVENTORY]: <BoxPalletIcon size={20} />,
      [PageEnum.RETURNS]: <BoxReturnIcon size={20} />,
      [PageEnum.BILLINGS]: <InvoiceIcon size={20} />,
      [PageEnum.SETTINGS]: <ElementSettingIcon size={20} />,
    };
    return iconMap[iconName] || <ViewDashboardIcon size={20} />;
  };

  const getIconComponent = (iconName: PageEnum) => {
    const iconMap: Record<string, React.ReactNode> = {
      [PageEnum.DASHBOARD]: <ViewDashboardIcon size={24} />,
      [PageEnum.ITEMS]: <BoxPalletIcon size={24} />,
      [PageEnum.ITEM_CREATE]: <BoxPalletAddIcon size={24} />,
      [PageEnum.ITEM_IMPORT_CREATE]: <UploadIcon size={24} />,
      [PageEnum.ITEM_IMPORT_UPDATE]: <UploadIcon size={24} />,
      [PageEnum.ITEM_MAP_LIST]: <FacilityShopIcon size={24} />,
      [PageEnum.ITEM_MAP_CREATE]: <BoxAttachIcon size={24} />,
      [PageEnum.ARRIVALS_PLAN]: <BoxRestockIcon size={24} />,
      [PageEnum.ARRIVALS_HISTORY]: <BoxPalletCheckIcon size={24} />,
      [PageEnum.ARRIVALS_CREATE]: <BoxPalletAddIcon size={24} />,
      [PageEnum.ARRIVALS_IMPORT_CREATE]: <UploadIcon size={24} />,
      [PageEnum.ORDERS]: <ClipboardListIcon size={24} />,
      [PageEnum.ORDER_CREATE]: <ClipboardAddIcon size={24} />,
      [PageEnum.ORDER_IMPORT_CREATE]: <UploadIcon size={24} />,
      [PageEnum.ORDER_IMPORT_HISTORY]: <HistoryIcon size={24} />,
      [PageEnum.ORDER_INCLUDING_CREATE]: <BoxUnsealedIcon size={24} />,
      [PageEnum.ORDER_SHIPPED_LIST]: <TruckIcon size={24} />,
      [PageEnum.DELIVERIES]: <FileReportIcon size={24} />,
      [PageEnum.DELIVERY_CREATE]: <FileReportAddIcon size={24} />,
      [PageEnum.DELIVERY_IMPORT_CREATE]: <UploadIcon size={24} />,
      [PageEnum.INVENTORY]: <BoxStockIcon size={24} />,
      [PageEnum.INVENTORY_SPECIFIC_TIME]: <CalendarAvailableIcon size={24} />,
      [PageEnum.RETURNS]: <DockOrderIcon size={24} />,
      [PageEnum.BILLINGS]: <InvoiceIcon size={24} />,
      [PageEnum.BILLING_ON_DELIVERY]: <InvoiceIcon size={24} />,
      [PageEnum.SETTINGS_PROFILE]: <PersonMaleIcon size={24} />,
      [PageEnum.SETTINGS_SHOPS]: <FacilityShopIcon size={24} />,
      [PageEnum.SETTINGS_DELIVERIES]: <LocationDotIcon size={24} />,
      [PageEnum.SETTINGS_BLACKLISTS]: <ClipboardDeleteIcon size={24} />,
      [PageEnum.SETTINGS_DELIVERY_METHODS]: <BoxDeliveryIcon size={24} />,
      [PageEnum.SETTINGS_DELIVERY_TIMES]: <ClockIcon size={24} />,
      [PageEnum.SETTINGS_PAYMENT_METHODS]: <HandOverCircleIcon size={24} />,
      [PageEnum.SETTINGS_ORDER_TRIGGERS]: <ArrowBranchIcon size={24} />,
      [PageEnum.SETTINGS_IMPORT]: <UploadIcon size={24} />,
      [PageEnum.SETTINGS_EXPORT]: <DownloadIcon size={24} />,
      [PageEnum.SETTINGS_CHANGE_PASSWORD]: <SecurityUnlockIcon size={24} />,
      [PageEnum.SETTINGS]: <ElementSettingIcon size={24} />,
      [PageEnum.LOGIN]: <ViewDashboardIcon size={24} />, // Default icon for login
    };
    return iconMap[iconName] || <ViewDashboardIcon size={24} />;
  };

  const handleParentPageClick = (menuItem: ParentMenuItem) => {
    if (menuItem.children) {
      if (isOpen) {
        // If sidebar is open and clicking the same tab, close it (toggle)
        // If clicking a different tab, keep sidebar open and update content
        if (currentParentPage === menuItem.page) {
          setMenuSidebarOpen(false);
        } else {
          setChildrenMenuTitle(menuItem.childMenuTitle || '');
          setMenuChildren(menuItem.children || []);
          setCurrentParentPage(menuItem.page);
        }
      } else {
        // Sidebar is closed, open it and set content
        setChildrenMenuTitle(menuItem.childMenuTitle || '');
        setMenuChildren(menuItem.children || []);
        setCurrentParentPage(menuItem.page);
        setMenuSidebarOpen(true);
      }
    } else {
      setCurrentParentPage(menuItem.page);
      navigate({ to: menuItem.path || '' });
      setMenuSidebarOpen(false);
    }
  };

  return (
    <div
      ref={leftSidebarRef}
      className={`fixed z-[50] md:left-4 md:bottom-4 ${hasBanner ? 'md:top-16' : 'md:top-4'} ${isOpen ? `flex inset-0 md:inset-auto md:!left-4 ${hasBanner ? 'md:!top-16' : 'md:!top-4'} md:!bottom-4` : 'max-md:hidden md:flex'}`}
    >
      {}
      {isOpen && (
        <div
          className="fixed inset-0"
          onClick={() => setMenuSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setMenuSidebarOpen(false);
          }}
          role="button"
          tabIndex={0}
          aria-label={t('common:closeSidebar')}
        />
      )}
      {/* Expandable Sidebar - Single container that expands; only transition width so left edge stays fixed on desktop */}
      <div
        className={`shrink-0 bg-white shadow-xl border-r border-gray-200 relative h-full transition-[width] duration-200 ease-in-out ${
          isOpen ? 'w-92 md:rounded-4xl' : 'w-16 rounded-4xl'
        }`}
      >
        {}
        <div className="absolute left-0 top-0 bottom-0 w-16 z-10 flex flex-col min-h-0">
          {/* Header */}
          <div className="shrink-0 p-2 border-b border-gray-200">
            <div className="flex justify-center">
              <img src={iconPath} alt="stockflow Logo" className="w-16 h-16 object-contain" />
            </div>
          </div>

          {/* Navigation Menu - scrollable when taller than viewport */}
          <div className="flex-1 min-h-0 overflow-y-auto p-1 hide-scrollbar">
            <nav className="space-y-2">
              {sideMenuData.map((item) => {
                const isActive = currentParentPage === item.page;
                if (!item.children && item.path) {
                  return (
                    <Link
                      key={item.page}
                      to={item.path}
                      preload={false}
                      className={`my-6 w-full flex flex-col items-center justify-center py-2 rounded-2xl no-underline ${
                        isActive ? 'text-primary' : 'text-gray-600 hover:bg-gray-50'
                      }`}
                      onClick={(e) => {
                        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                          setCurrentParentPage(item.page);
                          setMenuSidebarOpen(false);
                        }
                      }}
                    >
                      {getSidebarIconComponent(item.page as ParentPageType)}
                      <span className="text-sm text-center">{item.label}</span>
                    </Link>
                  );
                }
                return (
                  <Button
                    variant="text"
                    key={item.page}
                    onClick={() => handleParentPageClick(item)}
                    className={`my-6 w-full flex flex-col items-center justify-center py-6 rounded-2xl ${
                      isActive ? 'text-primary' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {getSidebarIconComponent(item.page as ParentPageType)}
                    <span className="text-sm text-center">{item.label}</span>
                  </Button>
                );
              })}
            </nav>
          </div>

          {/* Settings - always visible at bottom, no overlap */}
          <div className="shrink-0 py-6 border-t border-gray-200">
            <Button
              variant="text"
              onClick={() => handleParentPageClick(settingsMenuData)}
              className={`w-full flex flex-col items-center justify-center py-2 rounded-2xl ${
                currentParentPage === settingsMenuData.page
                  ? 'text-primary'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {getSidebarIconComponent(settingsMenuData.page)}
              <span className="text-sm text-center">{settingsMenuData.label}</span>
            </Button>
          </div>
        </div>

        {/* Expanded Content - Always rendered for smooth transitions */}
        <div
          className={`absolute left-16 top-0 bottom-0 border-l border-gray-100 rounded-r-2xl transition-all duration-200 ease-in-out ${
            isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          } flex flex-col`}
        >
          {/* Header with close Button */}
          <div className="p-4 flex items-center justify-between">
            <h4 className="text-xl font-semibold text-gray-800 inline-flex items-center gap-2">
              {childrenMenuTitle}
              {currentParentPage && NAVIGATION_MENU_HINT_KEY_MAP[currentParentPage] && (
                <HintTooltipByKey hintKey={NAVIGATION_MENU_HINT_KEY_MAP[currentParentPage]} />
              )}
            </h4>
            <Button
              variant="text"
              onClick={() => setMenuSidebarOpen(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <CloseIcon className="w-5 h-5 text-gray-500" />
            </Button>
          </div>

          {/* Category Content */}
          <div className="p-4 flex-1 overflow-y-auto hide-scrollbar">
            <div className="grid grid-cols-2 gap-4">
              {menuChildren.map((child) => {
                const isChildActive =
                  child.path === currentPath ||
                  (() => {
                    const pathParts = currentPath.split('/');
                    const defParts = child.path.split('/');
                    if (pathParts.length !== defParts.length) {
                      return false;
                    }
                    return defParts.every((defPart: string, index: number) => {
                      return defPart.startsWith('$') || defPart === pathParts[index];
                    });
                  })();
                return (
                  <Card
                    key={child.page}
                    className={`flex flex-col items-center justify-center gap-2 px-2 py-0 w-32 h-32 rounded-2xl border-none shadow-none cursor-pointer transition-colors ${
                      isChildActive ? 'bg-primary text-white' : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <Link
                      to={child.path}
                      preload={false}
                      className="flex h-full w-full items-center justify-center no-underline text-inherit"
                      onClick={(e) => {
                        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                          setCurrentParentPage(child.parentPath);
                          setMenuSidebarOpen(false);
                        }
                      }}
                    >
                      <CardContent className="flex flex-col items-center justify-center px-0 py-0 text-center">
                        {getIconComponent(child.page)}
                        <div className="text-sm text-center mt-1">{child.label}</div>
                      </CardContent>
                    </Link>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
