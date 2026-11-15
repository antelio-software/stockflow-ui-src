export enum PageEnum {
  DASHBOARD = 'dashboard',
  ITEMS = 'items',
  ITEM_CREATE = 'item-create',
  ITEM_UPDATE = 'item-update',
  ITEM_IMPORT_CREATE = 'item-import-create',
  ITEM_IMPORT_UPDATE = 'item-import-update',
  ITEM_MAP_LIST = 'item-map-list',
  ITEM_MAP_CREATE = 'item-map-create',
  ITEM_MAP_LIST_SHOPIFY = 'item-map-list-shopify',
  ITEM_MAP_CREATE_SHOPIFY = 'item-map-create-shopify',
  ITEM_MAP_LIST_SHOPIFY_V2 = 'item-map-list-shopify-v2',
  ITEM_MAP_CREATE_SHOPIFY_V2 = 'item-map-create-shopify-v2',
  ARRIVALS_PLAN = 'arrivals-plan',
  ARRIVALS_PLAN_UPDATE = 'arrivals-plan-update',
  ARRIVALS_HISTORY = 'arrivals-history',
  ARRIVALS_HISTORY_DETAIL = 'arrivals-history-detail',
  ARRIVALS_CREATE = 'arrivals-create',
  ARRIVALS_IMPORT_CREATE = 'arrivals-import-create',
  ORDERS = 'orders',
  ORDER_CREATE = 'order-create',
  ORDER_UPDATE = 'order-update',
  ORDER_IMPORT_CREATE = 'order-import-create',
  ORDER_IMPORT_HISTORY = 'order-import-history',
  ORDER_IMPORT_RESULT = 'order-import-result',
  API_LOGS = 'api-logs',
  ORDER_INCLUDING_CREATE = 'order-including-create',
  ORDER_SHIPPED_LIST = 'order-shipped-list',
  ORDER_SHIPPED_DETAIL = 'order-shipped-detail',
  DELIVERIES = 'deliveries',
  DELIVERY_CREATE = 'delivery-create',
  DELIVERY_UPDATE = 'delivery-update',
  DELIVERY_IMPORT_CREATE = 'delivery-import-create',
  INVENTORY = 'inventory',
  INVENTORY_SPECIFIC_TIME = 'inventory-specific-time',
  RETURNS = 'returns',
  BILLINGS = 'billings',
  BILLING_ON_DELIVERY = 'billing-on-delivery',
  BILLING_ON_DELIVERY_DETAIL = 'billing-on-delivery-detail',
  BILLING_INVOICE_DETAIL = 'billing-invoice-detail',
  BILLING_OPERATION_FEE_B2C_DETAIL = 'billing-operation-fee-b2c-detail',
  SETTINGS_CHANGE_PASSWORD = 'settings-change-password',
  BILLING_OPERATION_FEE_B2B_DETAIL = 'billing-operation-fee-b2b-detail',
  BILLING_STORAGE_FEE_DETAIL = 'billing-storage-fee-detail',
  BILLING_INBOUND_FEE_DETAIL = 'billing-inbound-fee-detail',
  BILLING_OPTION_FEE_DETAIL = 'billing-option-fee-detail',
  BILLING_RETURN_FEE_DETAIL = 'billing-return-fee-detail',
  BILLING_OTHER_FEE_DETAIL = 'billing-other-fee-detail',
  SETTINGS_PROFILE = 'settings-profile',
  SETTINGS_SHOPS = 'settings-shops',
  SETTINGS_SHOPS_CREATE = 'settings-shops-create',
  SETTINGS_SHOPS_EDIT = 'settings-shops-edit',
  SETTINGS_SHOPS_API_SHOPIFY = 'settings-shops-api-shopify',
  SETTINGS_SHOPS_API_SHOPIFY_V2 = 'settings-shops-api-shopify-v2',
  SHOPIFY_PARTNER_CALLBACK = 'shopify-partner-callback',
  SETTINGS_SHOPS_API_BASE = 'settings-shops-api-base',
  SETTINGS_SHOPS_API_BASE_CALLBACK = 'settings-shops-api-base-callback',
  SETTINGS_SHOPS_API_NEXT_ENGINE = 'settings-shops-api-next-engine',
  SETTINGS_SHOPS_API_NEXT_ENGINE_CALLBACK = 'settings-shops-api-next-engine-callback',
  SETTINGS_SHOPS_API_TEMU = 'settings-shops-api-temu',
  SETTINGS_SHOPS_API_CROSS_MALL = 'settings-shops-api-cross-mall',
  SETTINGS_SHOPS_API_COLOR_ME = 'settings-shops-api-color-me',
  SETTINGS_SHOPS_API_COLOR_ME_CALLBACK = 'settings-shops-api-color-me-callback',
  SETTINGS_SHOPS_API_EC_CUBE = 'settings-shops-api-ec-cube',
  SETTINGS_SHOPS_API_EC_CUBE_CALLBACK = 'settings-shops-api-ec-cube-callback',
  SETTINGS_SHOPS_API_SHOPSERVE = 'settings-shops-api-shopserve',
  SETTINGS_SHOPS_API_FUTURESHOP = 'settings-shops-api-futureshop',
  SETTINGS_SHOPS_API_YAHOO = 'settings-shops-api-yahoo',
  SETTINGS_SHOPS_API_YAHOO_CALLBACK = 'settings-shops-api-yahoo-callback',
  SETTINGS_SHOPS_API_RAKUTEN = 'settings-shops-api-rakuten',
  SETTINGS_SHOPS_API_QOO10 = 'settings-shops-api-qoo10',
  SETTINGS_SHOPS_API_MAKESHOP = 'settings-shops-api-makeshop',
  SETTINGS_SHOPS_API_ECFORCE = 'settings-shops-api-ecforce',
  SETTINGS_DELIVERIES = 'settings-deliveries',
  SETTINGS_DELIVERIES_CREATE = 'settings-deliveries-create',
  SETTINGS_DELIVERIES_EDIT = 'settings-deliveries-edit',
  SETTINGS_DELIVERIES_BULK = 'settings-deliveries-bulk',
  SETTINGS_BLACKLISTS = 'settings-blacklists',
  SETTINGS_BLACKLISTS_CREATE = 'settings-blacklists-create',
  SETTINGS_BLACKLISTS_BULK = 'settings-blacklists-bulk',
  SETTINGS_DELIVERY_METHODS = 'settings-delivery-methods',
  SETTINGS_DELIVERY_METHODS_CREATE = 'settings-delivery-methods-create',
  SETTINGS_DELIVERY_TIMES = 'settings-delivery-times',
  SETTINGS_DELIVERY_TIMES_CREATE = 'settings-delivery-times-create',
  SETTINGS_PAYMENT_METHODS = 'settings-payment-methods',
  SETTINGS_PAYMENT_METHODS_CREATE = 'settings-payment-methods-create',
  SETTINGS_ORDER_TRIGGERS = 'settings-order-triggers',
  SETTINGS_ORDER_TRIGGERS_CREATE = 'settings-order-triggers-create',
  SETTINGS_ORDER_TRIGGER_EDIT = 'settings-order-trigger-edit',
  SETTINGS_IMPORT = 'settings-import',
  SETTINGS_IMPORT_EDIT = 'settings-import-edit',
  SETTINGS_EXPORT = 'settings-export',
  SETTINGS_EXPORT_CREATE = 'settings-export-create',
  SETTINGS_EXPORT_EDIT = 'settings-export-edit',
  LOGIN = 'login',
  RESET_PASSWORD = 'reset-password',
  RESET_PASSWORD_COMPLETE = 'reset-password-complete',
  SETTINGS = 'settings',
  BILLINGS_MANAGEMENT = 'billings-management',
}
export const PageTitleLabels: Record<PageEnum, string> = {
  [PageEnum.DASHBOARD]: 'dashboard:title',
  [PageEnum.ITEMS]: 'item.list:title',
  [PageEnum.ITEM_CREATE]: 'item.create:title',
  [PageEnum.ITEM_UPDATE]: 'item.update:title',
  [PageEnum.ITEM_IMPORT_CREATE]: 'item.import-create:title',
  [PageEnum.ITEM_IMPORT_UPDATE]: 'item.import-update:title',
  [PageEnum.ITEM_MAP_LIST]: 'item.map-list:title',
  [PageEnum.ITEM_MAP_CREATE]: 'item.map-create:title',
  [PageEnum.ITEM_MAP_LIST_SHOPIFY]: 'item.map-list:title',
  [PageEnum.ITEM_MAP_CREATE_SHOPIFY]: 'item.map-create:title',
  [PageEnum.ITEM_MAP_LIST_SHOPIFY_V2]: 'item.map-list:title',
  [PageEnum.ITEM_MAP_CREATE_SHOPIFY_V2]: 'item.map-create:title',
  [PageEnum.ARRIVALS_PLAN]: 'arrival.plan:title',
  [PageEnum.ARRIVALS_PLAN_UPDATE]: 'arrival.plan-update:title',
  [PageEnum.ARRIVALS_HISTORY]: 'arrival.history:title',
  [PageEnum.ARRIVALS_HISTORY_DETAIL]: 'arrival.history:detail.title',
  [PageEnum.ARRIVALS_CREATE]: 'arrival.create:title',
  [PageEnum.ARRIVALS_IMPORT_CREATE]: 'arrival.import-create:title',
  [PageEnum.ORDERS]: 'order.list:title',
  [PageEnum.ORDER_CREATE]: 'order.create:title',
  [PageEnum.ORDER_UPDATE]: 'order.update:title',
  [PageEnum.ORDER_IMPORT_CREATE]: 'order.import-create:title',
  [PageEnum.ORDER_IMPORT_HISTORY]: 'order.import-history:title',
  [PageEnum.ORDER_IMPORT_RESULT]: 'order.import-result:title',
  [PageEnum.API_LOGS]: 'apiLogs:title',
  [PageEnum.ORDER_INCLUDING_CREATE]: 'order.including-create:title',
  [PageEnum.ORDER_SHIPPED_LIST]: 'order.shipped-list:title',
  [PageEnum.ORDER_SHIPPED_DETAIL]: 'order.shipped-list:detailTitle',
  [PageEnum.DELIVERIES]: 'delivery.list:title',
  [PageEnum.DELIVERY_CREATE]: 'delivery.create:title',
  [PageEnum.DELIVERY_UPDATE]: 'delivery.detail:title',
  [PageEnum.DELIVERY_IMPORT_CREATE]: 'delivery.import-create:title',
  [PageEnum.INVENTORY]: 'inventory.list:title',
  [PageEnum.INVENTORY_SPECIFIC_TIME]: 'inventory.specific-time:title',
  [PageEnum.RETURNS]: 'return.list:title',
  [PageEnum.BILLINGS]: 'billing.list:title',
  [PageEnum.BILLING_ON_DELIVERY]: 'billing.on-delivery:title',
  [PageEnum.BILLING_ON_DELIVERY_DETAIL]: 'billing.on-delivery-detail:title',
  [PageEnum.BILLING_INVOICE_DETAIL]: 'billing.invoice-detail:title',
  [PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL]: 'billing.fee-detail:operationFeeB2CTitle',
  [PageEnum.SETTINGS_CHANGE_PASSWORD]: 'setting.change-password:title',
  [PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL]: 'billing.fee-detail:operationFeeB2BTitle',
  [PageEnum.BILLING_STORAGE_FEE_DETAIL]: 'billing.fee-detail:storageFeeTitle',
  [PageEnum.BILLING_INBOUND_FEE_DETAIL]: 'billing.fee-detail:inboundFeeTitle',
  [PageEnum.BILLING_OPTION_FEE_DETAIL]: 'billing.fee-detail:optionFeeTitle',
  [PageEnum.BILLING_RETURN_FEE_DETAIL]: 'billing.fee-detail:returnFeeTitle',
  [PageEnum.BILLING_OTHER_FEE_DETAIL]: 'billing.fee-detail:otherFeeTitle',
  [PageEnum.SETTINGS_PROFILE]: 'setting.profile:title',
  [PageEnum.SETTINGS_SHOPS]: 'setting.shops:title',
  [PageEnum.SETTINGS_SHOPS_CREATE]: 'setting.shops:title',
  [PageEnum.SETTINGS_SHOPS_EDIT]: 'setting.shops:editTitle',
  [PageEnum.SETTINGS_SHOPS_API_SHOPIFY]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2]: 'setting.shops:apiSettings.title',
  [PageEnum.SHOPIFY_PARTNER_CALLBACK]: 'setting.shops:apiSettings.partnerCallback.title',
  [PageEnum.SETTINGS_SHOPS_API_BASE]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_BASE_CALLBACK]: 'setting.shops:apiSettings.callback.title',
  [PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE_CALLBACK]: 'setting.shops:apiSettings.callback.title',
  [PageEnum.SETTINGS_SHOPS_API_TEMU]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_CROSS_MALL]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_COLOR_ME]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_COLOR_ME_CALLBACK]: 'setting.shops:apiSettings.callback.title',
  [PageEnum.SETTINGS_SHOPS_API_EC_CUBE]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_EC_CUBE_CALLBACK]: 'setting.shops:apiSettings.callback.title',
  [PageEnum.SETTINGS_SHOPS_API_SHOPSERVE]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_FUTURESHOP]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_YAHOO]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_YAHOO_CALLBACK]: 'setting.shops:apiSettings.callback.title',
  [PageEnum.SETTINGS_SHOPS_API_RAKUTEN]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_QOO10]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_MAKESHOP]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_SHOPS_API_ECFORCE]: 'setting.shops:apiSettings.title',
  [PageEnum.SETTINGS_DELIVERIES]: 'setting.deliveries:title',
  [PageEnum.SETTINGS_DELIVERIES_CREATE]: 'setting.deliveries:title',
  [PageEnum.SETTINGS_DELIVERIES_EDIT]: 'setting.deliveries:title',
  [PageEnum.SETTINGS_DELIVERIES_BULK]: 'setting.deliveries:title',
  [PageEnum.SETTINGS_BLACKLISTS]: 'setting.blacklists:title',
  [PageEnum.SETTINGS_BLACKLISTS_CREATE]: 'setting.blacklists:title',
  [PageEnum.SETTINGS_BLACKLISTS_BULK]: 'setting.blacklists:title',
  [PageEnum.SETTINGS_DELIVERY_METHODS]: 'setting.delivery-methods:title',
  [PageEnum.SETTINGS_DELIVERY_METHODS_CREATE]: 'setting.delivery-methods:title',
  [PageEnum.SETTINGS_DELIVERY_TIMES]: 'setting.delivery-times:title',
  [PageEnum.SETTINGS_DELIVERY_TIMES_CREATE]: 'setting.delivery-times:title',
  [PageEnum.SETTINGS_PAYMENT_METHODS]: 'setting.payment-methods:title',
  [PageEnum.SETTINGS_PAYMENT_METHODS_CREATE]: 'setting.payment-methods:title',
  [PageEnum.SETTINGS_ORDER_TRIGGERS]: 'setting.order-triggers:title',
  [PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE]: 'setting.order-triggers:title',
  [PageEnum.SETTINGS_ORDER_TRIGGER_EDIT]: 'setting.order-triggers:editTitle',
  [PageEnum.SETTINGS_IMPORT]: 'setting.import:title',
  [PageEnum.SETTINGS_IMPORT_EDIT]: 'setting.import:editTitle',
  [PageEnum.SETTINGS_EXPORT]: 'setting.export:title',
  [PageEnum.SETTINGS_EXPORT_CREATE]: 'setting.export:createTitle',
  [PageEnum.SETTINGS_EXPORT_EDIT]: 'setting.export:editTitle',
  [PageEnum.LOGIN]: 'auth.signin:title',
  [PageEnum.RESET_PASSWORD]: 'auth.reset-password:title',
  [PageEnum.RESET_PASSWORD_COMPLETE]: 'auth.reset-password:complete.title',
  [PageEnum.SETTINGS]: 'setting.settings:title',
  [PageEnum.BILLINGS_MANAGEMENT]: 'billing.settings:title',
};

interface PageDefinition {
  path: string;
  title: string;
  meta?: {
    roles?: string[];
    breadcrumbs?: PageEnum[];
    breadcrumbLabels?: Record<PageEnum, string>;
    description?: string;
    keywords?: string[];
  };
  params?: readonly string[];
}

export const PageDef: Record<PageEnum, PageDefinition> = {
  [PageEnum.DASHBOARD]: {
    path: '/dashboard',
    title: PageTitleLabels[PageEnum.DASHBOARD],
  },
  [PageEnum.ITEMS]: {
    path: '/items',
    title: PageTitleLabels[PageEnum.ITEMS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ITEMS],
    },
  },
  [PageEnum.ITEM_CREATE]: {
    path: '/items/create',
    title: PageTitleLabels[PageEnum.ITEM_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ITEM_CREATE],
    },
  },
  [PageEnum.ITEM_UPDATE]: {
    path: '/items/update/$itemNo',
    title: PageTitleLabels[PageEnum.ITEM_UPDATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ITEMS, PageEnum.ITEM_UPDATE],
    },
    params: ['itemNo'] as const,
  },
  [PageEnum.ITEM_IMPORT_CREATE]: {
    path: '/items/import/create',
    title: PageTitleLabels[PageEnum.ITEM_IMPORT_CREATE],
  },
  [PageEnum.ITEM_IMPORT_UPDATE]: {
    path: '/items/import/update',
    title: PageTitleLabels[PageEnum.ITEM_IMPORT_UPDATE],
  },
  [PageEnum.ITEM_MAP_LIST]: {
    path: '/item-maps',
    title: PageTitleLabels[PageEnum.ITEM_MAP_LIST],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ITEM_MAP_LIST],
    },
  },
  [PageEnum.ITEM_MAP_CREATE]: {
    path: '/item-maps/create',
    title: PageTitleLabels[PageEnum.ITEM_MAP_CREATE],
  },
  [PageEnum.ITEM_MAP_LIST_SHOPIFY]: {
    path: '/item-maps/shopify',
    title: PageTitleLabels[PageEnum.ITEM_MAP_LIST_SHOPIFY],
  },
  [PageEnum.ITEM_MAP_CREATE_SHOPIFY]: {
    path: '/item-maps/shopify/create',
    title: PageTitleLabels[PageEnum.ITEM_MAP_CREATE_SHOPIFY],
  },
  [PageEnum.ITEM_MAP_LIST_SHOPIFY_V2]: {
    path: '/item-maps/shopify-v2',
    title: PageTitleLabels[PageEnum.ITEM_MAP_LIST_SHOPIFY_V2],
  },
  [PageEnum.ITEM_MAP_CREATE_SHOPIFY_V2]: {
    path: '/item-maps/shopify-v2/create',
    title: PageTitleLabels[PageEnum.ITEM_MAP_CREATE_SHOPIFY_V2],
  },
  [PageEnum.ARRIVALS_PLAN]: {
    path: '/arrivals/plan',
    title: PageTitleLabels[PageEnum.ARRIVALS_PLAN],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD],
    },
  },
  [PageEnum.ARRIVALS_PLAN_UPDATE]: {
    path: '/arrivals/plan/update/$itemPONo',
    title: PageTitleLabels[PageEnum.ARRIVALS_PLAN_UPDATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ARRIVALS_PLAN, PageEnum.ARRIVALS_PLAN_UPDATE],
    },
    params: ['itemPONo'] as const,
  },
  [PageEnum.ARRIVALS_HISTORY]: {
    path: '/arrivals/history',
    title: PageTitleLabels[PageEnum.ARRIVALS_HISTORY],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ARRIVALS_HISTORY],
    },
  },
  [PageEnum.ARRIVALS_HISTORY_DETAIL]: {
    path: '/arrivals/history/$itemPONo',
    title: PageTitleLabels[PageEnum.ARRIVALS_HISTORY_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.ARRIVALS_HISTORY,
        PageEnum.ARRIVALS_HISTORY_DETAIL,
      ],
    },
    params: ['itemPONo'] as const,
  },
  [PageEnum.ARRIVALS_CREATE]: {
    path: '/arrivals/create',
    title: PageTitleLabels[PageEnum.ARRIVALS_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ARRIVALS_PLAN],
    },
  },
  [PageEnum.ARRIVALS_IMPORT_CREATE]: {
    path: '/arrivals/import/create',
    title: PageTitleLabels[PageEnum.ARRIVALS_IMPORT_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD],
    },
  },
  [PageEnum.ORDERS]: {
    path: '/orders',
    title: PageTitleLabels[PageEnum.ORDERS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDERS],
    },
  },
  [PageEnum.ORDER_CREATE]: {
    path: '/orders/create',
    title: PageTitleLabels[PageEnum.ORDER_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDER_CREATE],
    },
  },
  [PageEnum.ORDER_UPDATE]: {
    path: '/orders/update/$custShopCode/$orderNo',
    title: PageTitleLabels[PageEnum.ORDER_UPDATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDERS, PageEnum.ORDER_UPDATE],
    },
    params: ['custShopCode', 'orderNo'] as const,
  },
  [PageEnum.ORDER_IMPORT_CREATE]: {
    path: '/orders/import/create',
    title: PageTitleLabels[PageEnum.ORDER_IMPORT_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDER_IMPORT_CREATE],
    },
  },
  [PageEnum.ORDER_IMPORT_HISTORY]: {
    path: '/orders/import/history',
    title: PageTitleLabels[PageEnum.ORDER_IMPORT_HISTORY],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDER_IMPORT_HISTORY],
    },
  },
  [PageEnum.ORDER_IMPORT_RESULT]: {
    path: '/orders/import/history/$batchNo',
    title: PageTitleLabels[PageEnum.ORDER_IMPORT_RESULT],
    params: ['batchNo'] as const,
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.ORDER_IMPORT_HISTORY,
        PageEnum.ORDER_IMPORT_RESULT,
      ],
    },
  },
  [PageEnum.API_LOGS]: {
    path: '/api-logs',
    title: PageTitleLabels[PageEnum.API_LOGS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.API_LOGS],
    },
  },
  [PageEnum.ORDER_INCLUDING_CREATE]: {
    path: '/orders/including/create',
    title: PageTitleLabels[PageEnum.ORDER_INCLUDING_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDER_INCLUDING_CREATE],
    },
  },
  [PageEnum.ORDER_SHIPPED_LIST]: {
    path: '/orders/shipped',
    title: PageTitleLabels[PageEnum.ORDER_SHIPPED_LIST],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDER_SHIPPED_LIST],
    },
  },
  [PageEnum.ORDER_SHIPPED_DETAIL]: {
    path: '/orders/shipped/$custShopCode/$orderNo',
    title: PageTitleLabels[PageEnum.ORDER_SHIPPED_DETAIL],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.ORDER_SHIPPED_LIST, PageEnum.ORDER_SHIPPED_DETAIL],
    },
    params: ['custShopCode', 'orderNo'] as const,
  },
  [PageEnum.DELIVERIES]: {
    path: '/deliveries',
    title: PageTitleLabels[PageEnum.DELIVERIES],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.DELIVERIES],
    },
  },
  [PageEnum.DELIVERY_CREATE]: {
    path: '/deliveries/create',
    title: PageTitleLabels[PageEnum.DELIVERY_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.DELIVERY_CREATE],
    },
  },
  [PageEnum.DELIVERY_UPDATE]: {
    path: '/deliveries/update/$custShopCode/$orderNo',
    title: PageTitleLabels[PageEnum.DELIVERY_UPDATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.DELIVERIES, PageEnum.DELIVERY_UPDATE],
    },
    params: ['custShopCode', 'orderNo'] as const,
  },
  [PageEnum.DELIVERY_IMPORT_CREATE]: {
    path: '/deliveries/import/create',
    title: PageTitleLabels[PageEnum.DELIVERY_IMPORT_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.DELIVERY_IMPORT_CREATE],
    },
  },
  [PageEnum.INVENTORY]: {
    path: '/inventory',
    title: PageTitleLabels[PageEnum.INVENTORY],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.INVENTORY],
    },
  },
  [PageEnum.INVENTORY_SPECIFIC_TIME]: {
    path: '/inventory/specific-time',
    title: PageTitleLabels[PageEnum.INVENTORY_SPECIFIC_TIME],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.INVENTORY, PageEnum.INVENTORY_SPECIFIC_TIME],
    },
  },
  [PageEnum.RETURNS]: {
    path: '/returns',
    title: PageTitleLabels[PageEnum.RETURNS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.RETURNS],
    },
  },
  [PageEnum.BILLINGS]: {
    path: '/billings',
    title: PageTitleLabels[PageEnum.BILLINGS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.BILLINGS_MANAGEMENT],
    },
  },
  [PageEnum.BILLING_ON_DELIVERY]: {
    path: '/billings/on-delivery',
    title: PageTitleLabels[PageEnum.BILLING_ON_DELIVERY],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.BILLING_ON_DELIVERY],
    },
  },
  [PageEnum.BILLING_ON_DELIVERY_DETAIL]: {
    path: '/billings/on-delivery/$yearMonth',
    title: PageTitleLabels[PageEnum.BILLING_ON_DELIVERY_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLING_ON_DELIVERY,
        PageEnum.BILLING_ON_DELIVERY_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_INVOICE_DETAIL]: {
    path: '/billings/invoice/$yearMonth',
    title: PageTitleLabels[PageEnum.BILLING_INVOICE_DETAIL],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.BILLINGS, PageEnum.BILLING_INVOICE_DETAIL],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL]: {
    path: '/billings/invoice/$yearMonth/operation-fee-b2c',
    title: PageTitleLabels[PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_OPERATION_FEE_B2C_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.SETTINGS_CHANGE_PASSWORD]: {
    path: '/settings/change-password',
    title: PageTitleLabels[PageEnum.SETTINGS_CHANGE_PASSWORD],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_CHANGE_PASSWORD],
    },
  },
  [PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL]: {
    path: '/billings/invoice/$yearMonth/operation-fee-b2b',
    title: PageTitleLabels[PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_OPERATION_FEE_B2B_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_STORAGE_FEE_DETAIL]: {
    path: '/billings/invoice/$yearMonth/storage-fee',
    title: PageTitleLabels[PageEnum.BILLING_STORAGE_FEE_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_STORAGE_FEE_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_INBOUND_FEE_DETAIL]: {
    path: '/billings/invoice/$yearMonth/inbound-fee',
    title: PageTitleLabels[PageEnum.BILLING_INBOUND_FEE_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_INBOUND_FEE_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_OPTION_FEE_DETAIL]: {
    path: '/billings/invoice/$yearMonth/option-fee',
    title: PageTitleLabels[PageEnum.BILLING_OPTION_FEE_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_OPTION_FEE_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_RETURN_FEE_DETAIL]: {
    path: '/billings/invoice/$yearMonth/return-fee',
    title: PageTitleLabels[PageEnum.BILLING_RETURN_FEE_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_RETURN_FEE_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.BILLING_OTHER_FEE_DETAIL]: {
    path: '/billings/invoice/$yearMonth/other-fee',
    title: PageTitleLabels[PageEnum.BILLING_OTHER_FEE_DETAIL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.BILLINGS,
        PageEnum.BILLING_INVOICE_DETAIL,
        PageEnum.BILLING_OTHER_FEE_DETAIL,
      ],
    },
    params: ['yearMonth'] as const,
  },
  [PageEnum.SETTINGS_PROFILE]: {
    path: '/settings/profile',
    title: PageTitleLabels[PageEnum.SETTINGS_PROFILE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_PROFILE],
    },
  },
  [PageEnum.SETTINGS_SHOPS]: {
    path: '/settings/shops',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS],
    },
  },
  [PageEnum.SETTINGS_SHOPS_CREATE]: {
    path: '/settings/shops/create',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS],
    },
  },
  [PageEnum.SETTINGS_SHOPS_EDIT]: {
    path: '/settings/shops/edit/$custShopCode',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_EDIT],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS, PageEnum.SETTINGS_SHOPS_EDIT],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_SHOPIFY]: {
    path: '/settings/shops/$custShopCode/api/shopify',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_SHOPIFY],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_SHOPIFY,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2]: {
    path: '/settings/shops/$custShopCode/api/shopify-v2',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SHOPIFY_PARTNER_CALLBACK]: {
    path: '/settings/shops/api/shopify-v2/launch',
    title: PageTitleLabels[PageEnum.SHOPIFY_PARTNER_CALLBACK],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS, PageEnum.SETTINGS_SHOPS],
    },
  },
  [PageEnum.SETTINGS_SHOPS_API_BASE]: {
    path: '/settings/shops/$custShopCode/api/base',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_BASE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS, PageEnum.SETTINGS_SHOPS_API_BASE],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_BASE_CALLBACK]: {
    path: '/ec_api/base/callback',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_BASE_CALLBACK],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_BASE_CALLBACK,
      ],
    },
  },
  [PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE]: {
    path: '/settings/shops/$custShopCode/api/next-engine',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_COLOR_ME]: {
    path: '/settings/shops/$custShopCode/api/color-me',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_COLOR_ME],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_COLOR_ME,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_COLOR_ME_CALLBACK]: {
    path: '/ec_api/ColorMe/callback',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_COLOR_ME_CALLBACK],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_COLOR_ME_CALLBACK,
      ],
    },
  },
  [PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE_CALLBACK]: {
    path: '/ec_api/NextEngine/callback',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE_CALLBACK],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE_CALLBACK,
      ],
    },
  },
  [PageEnum.SETTINGS_SHOPS_API_TEMU]: {
    path: '/settings/shops/$custShopCode/api/temu',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_TEMU],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS, PageEnum.SETTINGS_SHOPS_API_TEMU],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_CROSS_MALL]: {
    path: '/settings/shops/$custShopCode/api/cross-mall',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_CROSS_MALL],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_CROSS_MALL,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_EC_CUBE]: {
    path: '/settings/shops/$custShopCode/api/ec-cube',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_EC_CUBE],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_EC_CUBE,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_SHOPSERVE]: {
    path: '/settings/shops/$custShopCode/api/shopserve',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_SHOPSERVE],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_SHOPSERVE,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_EC_CUBE_CALLBACK]: {
    path: '/ec_api/EC-CUBE4/callback',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_EC_CUBE_CALLBACK],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_EC_CUBE_CALLBACK,
      ],
    },
  },
  [PageEnum.SETTINGS_SHOPS_API_FUTURESHOP]: {
    path: '/settings/shops/$custShopCode/api/futureshop',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_FUTURESHOP],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_FUTURESHOP,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_YAHOO]: {
    path: '/settings/shops/$custShopCode/api/yahoo',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_YAHOO],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS, PageEnum.SETTINGS_SHOPS_API_YAHOO],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_YAHOO_CALLBACK]: {
    path: '/ec-api/yahoo/callback',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_YAHOO_CALLBACK],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_YAHOO_CALLBACK,
      ],
    },
  },
  [PageEnum.SETTINGS_SHOPS_API_RAKUTEN]: {
    path: '/settings/shops/$custShopCode/api/rakuten',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_RAKUTEN],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_RAKUTEN,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_QOO10]: {
    path: '/settings/shops/$custShopCode/api/qoo10',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_QOO10],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_SHOPS, PageEnum.SETTINGS_SHOPS_API_QOO10],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_MAKESHOP]: {
    path: '/settings/shops/$custShopCode/api/makeshop',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_MAKESHOP],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_MAKESHOP,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_SHOPS_API_ECFORCE]: {
    path: '/settings/shops/$custShopCode/api/ecforce',
    title: PageTitleLabels[PageEnum.SETTINGS_SHOPS_API_ECFORCE],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_SHOPS,
        PageEnum.SETTINGS_SHOPS_API_ECFORCE,
      ],
    },
    params: ['custShopCode'] as const,
  },
  [PageEnum.SETTINGS_DELIVERIES]: {
    path: '/settings/deliveries',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERIES],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERIES],
    },
  },
  [PageEnum.SETTINGS_DELIVERIES_CREATE]: {
    path: '/settings/deliveries/create',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERIES_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERIES],
    },
  },
  [PageEnum.SETTINGS_DELIVERIES_EDIT]: {
    path: '/settings/deliveries/edit/$ecCustomerCode',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERIES_EDIT],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_DELIVERIES,
        PageEnum.SETTINGS_DELIVERIES_EDIT,
      ],
    },
    params: ['ecCustomerCode'] as const,
  },
  [PageEnum.SETTINGS_DELIVERIES_BULK]: {
    path: '/settings/deliveries/bulk',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERIES_BULK],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERIES],
    },
  },
  [PageEnum.SETTINGS_BLACKLISTS]: {
    path: '/settings/blacklists',
    title: PageTitleLabels[PageEnum.SETTINGS_BLACKLISTS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_BLACKLISTS],
    },
  },
  [PageEnum.SETTINGS_BLACKLISTS_CREATE]: {
    path: '/settings/blacklists/create',
    title: PageTitleLabels[PageEnum.SETTINGS_BLACKLISTS_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_BLACKLISTS],
    },
  },
  [PageEnum.SETTINGS_BLACKLISTS_BULK]: {
    path: '/settings/blacklists/bulk',
    title: PageTitleLabels[PageEnum.SETTINGS_BLACKLISTS_BULK],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_BLACKLISTS],
    },
  },
  [PageEnum.SETTINGS_DELIVERY_METHODS]: {
    path: '/settings/delivery-methods',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERY_METHODS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERY_METHODS],
    },
  },
  [PageEnum.SETTINGS_DELIVERY_METHODS_CREATE]: {
    path: '/settings/delivery-methods/create',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERY_METHODS_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERY_METHODS],
    },
  },
  [PageEnum.SETTINGS_DELIVERY_TIMES]: {
    path: '/settings/delivery-times',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERY_TIMES],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERY_TIMES],
    },
  },
  [PageEnum.SETTINGS_DELIVERY_TIMES_CREATE]: {
    path: '/settings/delivery-times/create',
    title: PageTitleLabels[PageEnum.SETTINGS_DELIVERY_TIMES_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_DELIVERY_TIMES],
    },
  },
  [PageEnum.SETTINGS_PAYMENT_METHODS]: {
    path: '/settings/payment-methods',
    title: PageTitleLabels[PageEnum.SETTINGS_PAYMENT_METHODS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_PAYMENT_METHODS],
    },
  },
  [PageEnum.SETTINGS_PAYMENT_METHODS_CREATE]: {
    path: '/settings/payment-methods/create',
    title: PageTitleLabels[PageEnum.SETTINGS_PAYMENT_METHODS_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_PAYMENT_METHODS],
    },
  },
  [PageEnum.SETTINGS_ORDER_TRIGGERS]: {
    path: '/settings/order-triggers',
    title: PageTitleLabels[PageEnum.SETTINGS_ORDER_TRIGGERS],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_ORDER_TRIGGERS],
    },
  },
  [PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE]: {
    path: '/settings/order-triggers/create',
    title: PageTitleLabels[PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_ORDER_TRIGGERS],
    },
  },
  [PageEnum.SETTINGS_ORDER_TRIGGER_EDIT]: {
    path: '/settings/order-triggers/edit/$triggerId',
    title: PageTitleLabels[PageEnum.SETTINGS_ORDER_TRIGGER_EDIT],
    meta: {
      breadcrumbs: [
        PageEnum.DASHBOARD,
        PageEnum.SETTINGS_ORDER_TRIGGERS,
        PageEnum.SETTINGS_ORDER_TRIGGER_EDIT,
      ],
    },
    params: ['triggerId'] as const,
  },
  [PageEnum.SETTINGS_IMPORT]: {
    path: '/settings/import',
    title: PageTitleLabels[PageEnum.SETTINGS_IMPORT],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_IMPORT],
    },
  },
  [PageEnum.SETTINGS_IMPORT_EDIT]: {
    path: '/settings/import/edit/$importFormatID',
    title: PageTitleLabels[PageEnum.SETTINGS_IMPORT_EDIT],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_IMPORT, PageEnum.SETTINGS_IMPORT_EDIT],
    },
    params: ['importFormatID'] as const,
  },
  [PageEnum.SETTINGS_EXPORT]: {
    path: '/settings/export',
    title: PageTitleLabels[PageEnum.SETTINGS_EXPORT],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_EXPORT],
    },
  },
  [PageEnum.SETTINGS_EXPORT_CREATE]: {
    path: '/settings/export/create',
    title: PageTitleLabels[PageEnum.SETTINGS_EXPORT_CREATE],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_EXPORT],
    },
  },
  [PageEnum.SETTINGS_EXPORT_EDIT]: {
    path: '/settings/export/edit/$exportFormatID',
    title: PageTitleLabels[PageEnum.SETTINGS_EXPORT_EDIT],
    meta: {
      breadcrumbs: [PageEnum.DASHBOARD, PageEnum.SETTINGS_EXPORT, PageEnum.SETTINGS_EXPORT_EDIT],
    },
    params: ['exportFormatID'] as const,
  },
  [PageEnum.SETTINGS]: {
    path: '/settings',
    title: PageTitleLabels[PageEnum.SETTINGS],
  },
  [PageEnum.LOGIN]: {
    path: '/authentication',
    title: PageTitleLabels[PageEnum.LOGIN],
  },
  [PageEnum.RESET_PASSWORD]: {
    path: '/reset-password',
    title: PageTitleLabels[PageEnum.RESET_PASSWORD],
  },
  [PageEnum.RESET_PASSWORD_COMPLETE]: {
    path: '/reset-password/complete',
    title: PageTitleLabels[PageEnum.RESET_PASSWORD_COMPLETE],
  },
  [PageEnum.BILLINGS_MANAGEMENT]: {
    path: '/billings',
    title: PageTitleLabels[PageEnum.BILLINGS_MANAGEMENT],
  },
};

export const getPageDefFromPath = (path: string): PageDefinition | undefined => {
  return Object.values(PageDef).find((pageDef) => {
    if (pageDef.path === path) {
      return true;
    }

    const pathParts = path.split('/');
    const defParts = pageDef.path.split('/');

    if (pathParts.length !== defParts.length) {
      return false;
    }

    return defParts.every((defPart, index) => {
      return defPart.startsWith('$') || defPart === pathParts[index];
    });
  });
};
