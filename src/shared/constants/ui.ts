import type { ComboboxOption } from '@acme/design-system';
import type { TFunction } from 'i18next';
import { StringUtil } from '../../utils/stringUtil';
import { COUNTRY_CODE } from './const';
import { PageDef, PageEnum } from './pageDef';

export const DEFAULT_LIMIT = 50;
export const DEFAULT_OFFSET = 0;
export const FETCH_ALL_LIMIT = 5000;
export const DEFAULT_PAGE = 1;
export const SIDEBAR_Z_INDEX = 50;

export const CUSTOMER_PORTAL_URL =
  'https://knowledge.stockflow.example/_hcms/mem/login?redirect_url=https%3A%2F%2Fknowledge.stockflow.example%2Ftickets-view';
export const HELP_CENTER_URL = 'https://knowledge.stockflow.example/help';
export const FAQ_URL = 'https://stockflow.example/questions';
export const UPDATE_INFO_URL = 'https://stockflow.example/news';
export const COLUMN_URL = 'https://stockflow.example/journal';
export const STORE_CREATOR_PRO_LOGIN_URL = 'https://pro.store.yahoo.co.jp/protop';
export const MAKESHOP_URL = 'https://makeshop.jp/';
export const SHOP_SERVE_ADMIN_URL = 'https://kanri.shopserve.jp/';
export const QOO10_QSM_URL = 'https://qsm.qoo10.jp/GMKT.INC.Gsm.Web/login.aspx';
export const FEEDBACK_FORM_URL =
  'https://acme.larksuite.example/share/base/form/shrjp3tSeySCmhf20qTlk8KCI3f';

interface BaseMenuItem {
  label: string;
  page: PageEnum;
}

export interface ParentMenuItem extends BaseMenuItem {
  path?: string;
  childMenuTitle?: string;
  children?: ChildMenuItem[];
}

export type ParentPageType =
  | PageEnum.DASHBOARD
  | PageEnum.ITEMS
  | PageEnum.ARRIVALS_PLAN
  | PageEnum.ORDERS
  | PageEnum.DELIVERIES
  | PageEnum.INVENTORY
  | PageEnum.RETURNS
  | PageEnum.BILLINGS
  | PageEnum.SETTINGS;

export interface ChildMenuItem extends BaseMenuItem {
  parentPath: ParentPageType;
  page: PageEnum;
  path: string;
}

export type SideMenuStructure = ParentMenuItem[];

export const getSettingsMenuData = (
  t: TFunction,
): ParentMenuItem & { page: PageEnum.SETTINGS } => ({
  label: t('common:sideMenu.setting.title'),
  childMenuTitle: t('common:sideMenu.setting.childMenuTitle'),
  page: PageEnum.SETTINGS,
  children: [
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.profile'),
      page: PageEnum.SETTINGS_PROFILE,
      path: PageDef[PageEnum.SETTINGS_PROFILE].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.changePassword'),
      page: PageEnum.SETTINGS_CHANGE_PASSWORD,
      path: PageDef[PageEnum.SETTINGS_CHANGE_PASSWORD].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.shops'),
      page: PageEnum.SETTINGS_SHOPS,
      path: PageDef[PageEnum.SETTINGS_SHOPS].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.deliveries'),
      page: PageEnum.SETTINGS_DELIVERIES,
      path: PageDef[PageEnum.SETTINGS_DELIVERIES].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.blacklists'),
      page: PageEnum.SETTINGS_BLACKLISTS,
      path: PageDef[PageEnum.SETTINGS_BLACKLISTS].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.deliveryMethods'),
      page: PageEnum.SETTINGS_DELIVERY_METHODS,
      path: PageDef[PageEnum.SETTINGS_DELIVERY_METHODS].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.deliveryTimes'),
      page: PageEnum.SETTINGS_DELIVERY_TIMES,
      path: PageDef[PageEnum.SETTINGS_DELIVERY_TIMES].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.paymentMethods'),
      page: PageEnum.SETTINGS_PAYMENT_METHODS,
      path: PageDef[PageEnum.SETTINGS_PAYMENT_METHODS].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.orderTriggers'),
      page: PageEnum.SETTINGS_ORDER_TRIGGERS,
      path: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.import'),
      page: PageEnum.SETTINGS_IMPORT,
      path: PageDef[PageEnum.SETTINGS_IMPORT].path,
    },
    {
      parentPath: PageEnum.SETTINGS,
      label: t('common:sideMenu.setting.children.export'),
      page: PageEnum.SETTINGS_EXPORT,
      path: PageDef[PageEnum.SETTINGS_EXPORT].path,
    },
  ],
});

export const getSideMenuData = (t: TFunction): SideMenuStructure => [
  {
    label: t('common:sideMenu.home'),
    page: PageEnum.DASHBOARD,
    path: PageDef[PageEnum.DASHBOARD].path,
  },
  {
    label: t('common:sideMenu.item.title'),
    childMenuTitle: t('common:sideMenu.item.childMenuTitle'),
    page: PageEnum.ITEMS,
    children: [
      {
        parentPath: PageEnum.ITEMS,
        label: t('common:sideMenu.item.children.list'),
        page: PageEnum.ITEMS,
        path: PageDef[PageEnum.ITEMS].path,
      },
      {
        parentPath: PageEnum.ITEMS,
        label: t('common:sideMenu.item.children.create'),
        page: PageEnum.ITEM_CREATE,
        path: PageDef[PageEnum.ITEM_CREATE].path,
      },
      {
        parentPath: PageEnum.ITEMS,
        label: t('common:sideMenu.item.children.importCreate'),
        page: PageEnum.ITEM_IMPORT_CREATE,
        path: PageDef[PageEnum.ITEM_IMPORT_CREATE].path,
      },
      {
        parentPath: PageEnum.ITEMS,
        label: t('common:sideMenu.item.children.importUpdate'),
        page: PageEnum.ITEM_IMPORT_UPDATE,
        path: PageDef[PageEnum.ITEM_IMPORT_UPDATE].path,
      },
      {
        parentPath: PageEnum.ITEMS,
        label: t('common:sideMenu.item.children.mapList'),
        page: PageEnum.ITEM_MAP_LIST,
        path: PageDef[PageEnum.ITEM_MAP_LIST].path,
      },
      {
        parentPath: PageEnum.ITEMS,
        label: t('common:sideMenu.item.children.mapCreate'),
        page: PageEnum.ITEM_MAP_CREATE,
        path: PageDef[PageEnum.ITEM_MAP_CREATE].path,
      },
    ],
  },
  {
    label: t('common:sideMenu.arrival.title'),
    childMenuTitle: t('common:sideMenu.arrival.childMenuTitle'),
    page: PageEnum.ARRIVALS_PLAN,
    children: [
      {
        parentPath: PageEnum.ARRIVALS_PLAN,
        label: t('common:sideMenu.arrival.children.plan'),
        page: PageEnum.ARRIVALS_PLAN,
        path: PageDef[PageEnum.ARRIVALS_PLAN].path,
      },
      {
        parentPath: PageEnum.ARRIVALS_PLAN,
        label: t('common:sideMenu.arrival.children.history'),
        page: PageEnum.ARRIVALS_HISTORY,
        path: PageDef[PageEnum.ARRIVALS_HISTORY].path,
      },
      {
        parentPath: PageEnum.ARRIVALS_PLAN,
        label: t('common:sideMenu.arrival.children.create'),
        page: PageEnum.ARRIVALS_CREATE,
        path: PageDef[PageEnum.ARRIVALS_CREATE].path,
      },
      {
        parentPath: PageEnum.ARRIVALS_PLAN,
        label: t('common:sideMenu.arrival.children.importCreate'),
        page: PageEnum.ARRIVALS_IMPORT_CREATE,
        path: PageDef[PageEnum.ARRIVALS_IMPORT_CREATE].path,
      },
    ],
  },
  {
    label: t('common:sideMenu.order.title'),
    childMenuTitle: t('common:sideMenu.order.childMenuTitle'),
    page: PageEnum.ORDERS,
    children: [
      {
        parentPath: PageEnum.ORDERS,
        label: t('common:sideMenu.order.children.list'),
        page: PageEnum.ORDERS,
        path: PageDef[PageEnum.ORDERS].path,
      },
      {
        parentPath: PageEnum.ORDERS,
        label: t('common:sideMenu.order.children.create'),
        page: PageEnum.ORDER_CREATE,
        path: PageDef[PageEnum.ORDER_CREATE].path,
      },
      {
        parentPath: PageEnum.ORDERS,
        label: t('common:sideMenu.order.children.importCreate'),
        page: PageEnum.ORDER_IMPORT_CREATE,
        path: PageDef[PageEnum.ORDER_IMPORT_CREATE].path,
      },
      {
        parentPath: PageEnum.ORDERS,
        label: t('common:sideMenu.order.children.importHistory'),
        page: PageEnum.ORDER_IMPORT_HISTORY,
        path: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path,
      },
      {
        parentPath: PageEnum.ORDERS,
        label: t('common:sideMenu.order.children.includingCreate'),
        page: PageEnum.ORDER_INCLUDING_CREATE,
        path: PageDef[PageEnum.ORDER_INCLUDING_CREATE].path,
      },
      {
        parentPath: PageEnum.ORDERS,
        label: t('common:sideMenu.order.children.shippedList'),
        page: PageEnum.ORDER_SHIPPED_LIST,
        path: PageDef[PageEnum.ORDER_SHIPPED_LIST].path,
      },
    ],
  },
  {
    label: t('common:sideMenu.delivery.title'),
    childMenuTitle: t('common:sideMenu.delivery.childMenuTitle'),
    page: PageEnum.DELIVERIES,
    children: [
      {
        parentPath: PageEnum.DELIVERIES,
        label: t('common:sideMenu.delivery.children.list'),
        page: PageEnum.DELIVERIES,
        path: PageDef[PageEnum.DELIVERIES].path,
      },
      {
        parentPath: PageEnum.DELIVERIES,
        label: t('common:sideMenu.delivery.children.create'),
        page: PageEnum.DELIVERY_CREATE,
        path: PageDef[PageEnum.DELIVERY_CREATE].path,
      },
      {
        parentPath: PageEnum.DELIVERIES,
        label: t('common:sideMenu.delivery.children.importCreate'),
        page: PageEnum.DELIVERY_IMPORT_CREATE,
        path: PageDef[PageEnum.DELIVERY_IMPORT_CREATE].path,
      },
      {
        parentPath: PageEnum.DELIVERIES,
        label: t('common:sideMenu.delivery.children.shippedList'),
        page: PageEnum.ORDER_SHIPPED_LIST,
        path: PageDef[PageEnum.ORDER_SHIPPED_LIST].path,
      },
    ],
  },
  {
    label: t('common:sideMenu.inventory.title'),
    childMenuTitle: t('common:sideMenu.inventory.childMenuTitle'),
    page: PageEnum.INVENTORY,
    children: [
      {
        parentPath: PageEnum.INVENTORY,
        label: t('common:sideMenu.inventory.children.list'),
        page: PageEnum.INVENTORY,
        path: PageDef[PageEnum.INVENTORY].path,
      },
      {
        parentPath: PageEnum.INVENTORY,
        label: t('common:sideMenu.inventory.children.specificTime'),
        page: PageEnum.INVENTORY_SPECIFIC_TIME,
        path: PageDef[PageEnum.INVENTORY_SPECIFIC_TIME].path,
      },
    ],
  },
  {
    label: t('common:sideMenu.return'),
    page: PageEnum.RETURNS,
    path: PageDef[PageEnum.RETURNS].path,
  },
  {
    label: t('common:sideMenu.billing.title'),
    childMenuTitle: t('common:sideMenu.billing.childMenuTitle'),
    page: PageEnum.BILLINGS,
    children: [
      {
        parentPath: PageEnum.BILLINGS,
        label: t('common:sideMenu.billing.children.list'),
        page: PageEnum.BILLINGS,
        path: PageDef[PageEnum.BILLINGS].path,
      },
      {
        parentPath: PageEnum.BILLINGS,
        label: t('common:sideMenu.billing.children.onDelivery'),
        page: PageEnum.BILLING_ON_DELIVERY,
        path: PageDef[PageEnum.BILLING_ON_DELIVERY].path,
      },
    ],
  },
];

export const MALL_GENERAL_PURPOSE_COLOR = '#9CA3AF';
export const MALL_AMAZON_COLOR = '#ED6C2D';
export const MALL_RAKUTEN_COLOR = '#BF0000';
export const MALL_YAHOO_COLOR = '#FF0133';
export const MALL_QOO10_COLOR = '#943CF6';
export const MALL_AU_PAY_COLOR = '#EB5505';
export const MALL_SHOPLIST_COLOR = '#313131';
export const MALL_ZOZOTOWN_COLOR = '#2D2D2D';
export const MALL_NETSEA_COLOR = '#E60012';
export const MALL_SHOPIFY_COLOR = '#95BF47';
export const MALL_COLOR_ME_COLOR = '#0384E1';
export const MALL_BASE_COLOR = '#0FAFAA';
export const MALL_SHOP_SERVE_COLOR = '#283553';
export const MALL_EC_FORCE_COLOR = '#0061FF';
export const MALL_B_CART_COLOR = '#00A0E9';
export const MALL_FUTURE_SHOP_COLOR = '#FF4B00';
export const MALL_MAKE_SHOP_COLOR = '#2389CA';
export const MALL_EC_CUBE_4_COLOR = '#FCCF00';
export const MALL_STORES_COLOR = '#002E4E';
export const MALL_CROSS_MALL_COLOR = '#E33D52';
export const MALL_NEXT_ENGINE_COLOR = '#0099FF';
export const MALL_GOQ_SYSTEM_COLOR = '#D32D27';
export const MALL_KUROSUMA_COLOR = '#0293FF';
export const MALL_TEMU_COLOR = '#FF4D4F';
export const MALL_SHOPIFY_V2_COLOR = '#95BF47';
export const MALL_MAKE_SHOP_V2_COLOR = '#2389CA';

export const COD_PAYMENT_METHOD_NAMES = ['Cash on Delivery', 'Cash on Delivery', 'Cash on Delivery'];

export const ALLIANCE_NO_HIDE_COD_WRAPPING_RECEIPT = '100767';

export const COMPANY_CODE_TO_DISPLAY_SUPPLIER = '100402';

export const ALLIANCE_NO_BILLING_ACCESS_DENIED = '120';

export const ALLIANCE_NO_HIDE_INVOICE_DOWNLOAD = '110';

export const JP_PREFECTURES = [
  'Hokkaido',
  'Aomori',
  'Iwate',
  'Miyagi',
  'Akita',
  'Yamagata',
  'Fukushima',
  'Ibaraki',
  'Tochigi',
  'Gunma',
  'Saitama',
  'Chiba',
  'Tokyo',
  'Kanagawa',
  'Niigata',
  'Toyama',
  'Ishikawa',
  'Fukui',
  'Yamanashi',
  'Nagano',
  'Gifu',
  'Shizuoka',
  'Aichi',
  'Mie',
  'Shiga',
  'Kyoto-fu',
  'Osaka',
  'Hyogo',
  'Nara',
  'Wakayama',
  'Tottori',
  'Shimane',
  'Okayama',
  'Hiroshima',
  'Yamaguchi',
  'Tokushima',
  'Kagawa',
  'Ehime',
  'Kochi',
  'Fukuoka',
  'Saga',
  'Nagasaki',
  'Kumamoto',
  'Oita',
  'Miyazaki',
  'Kagoshima',
  'Okinawa',
];

export const getCountryCodeOptions = (t: TFunction): ComboboxOption[] =>
  Object.entries(COUNTRY_CODE).map(([_, value]) => ({
    value: value,
    label: `[${value}] ${t(`common:countryCode.${StringUtil.snakeToCamelCase(value)}`)}`,
  }));

export type ImportStatus = 'idle' | 'success' | 'error';

/**
 * Builds a reverse mapping from child PageEnum to parent ParentPageType
 * by traversing the menu data structure
 */
const buildPageToParentMap = (): Map<PageEnum, ParentPageType> => {
  const map = new Map<PageEnum, ParentPageType>();
  // Use a dummy TFunction for building the map (labels not needed)
  const dummyT = ((key: string) => key) as TFunction;
  const sideMenuData = getSideMenuData(dummyT);
  const settingsMenuData = getSettingsMenuData(dummyT);

  // Add all parent pages as their own parent
  for (const parent of sideMenuData) {
    map.set(parent.page, parent.page as ParentPageType);
    // Add all children
    if (parent.children) {
      for (const child of parent.children) {
        map.set(child.page, child.parentPath);
      }
    }
  }

  // Add settings menu
  map.set(settingsMenuData.page, settingsMenuData.page);
  if (settingsMenuData.children) {
    for (const child of settingsMenuData.children) {
      map.set(child.page, child.parentPath);
    }
  }

  return map;
};

// Cache the map to avoid rebuilding on every call
let pageToParentMap: Map<PageEnum, ParentPageType> | null = null;

/**
 * Maps a PageEnum to its parent ParentPageType for sidebar navigation.
 * Uses the menu data structure to automatically determine parent-child relationships.
 */
export const getParentPageFromPage = (page: PageEnum): ParentPageType => {
  if (!pageToParentMap) {
    pageToParentMap = buildPageToParentMap();
  }
  return pageToParentMap.get(page) ?? PageEnum.DASHBOARD;
};
