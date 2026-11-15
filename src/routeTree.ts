import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { apiLogsRoutesConfig } from './features/api-logs/route-config';
import { arrivalRoutesConfig } from './features/arrival/route-config';
import { authRoutesConfig } from './features/auth/route-config';
import { billingRoutesConfig } from './features/billing/route-config';
import { dashboardRoutesConfig } from './features/dashboard/route-config';
import { deliveryRoutesConfig } from './features/deliveries/route-config';
import { inventoryRoutesConfig } from './features/inventory/route-config';
import { itemMapRoutesConfig } from './features/item-maps/route-config';
import { itemRoutesConfig } from './features/items/route-config';
import { orderRoutesConfig } from './features/orders/route-config';
import { returnsRoutesConfig } from './features/returns/route-config';
import { settingsRoutesConfig } from './features/settings/route-config';
import Root from './routes/__root';
import { PageDef, PageEnum } from './shared/constants/pageDef';

const rootRoute = createRootRoute({
  component: Root,
  beforeLoad: async ({ location }) => {
    if (
      location.pathname === PageDef[PageEnum.LOGIN].path ||
      location.pathname === PageDef[PageEnum.RESET_PASSWORD].path ||
      location.pathname === PageDef[PageEnum.RESET_PASSWORD_COMPLETE].path
    ) {
      return {};
    }
    return {};
  },
});
const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  ...authRoutesConfig.auth,
});

const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  ...authRoutesConfig.resetPassword,
});

const resetPasswordCompleteRoute = createRoute({
  getParentRoute: () => rootRoute,
  ...authRoutesConfig.resetPasswordComplete,
});

const shopifyPartnerCallbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  ...settingsRoutesConfig.shopifyPartnerCallback,
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  ...authRoutesConfig.authenticated,
});

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...dashboardRoutesConfig.dashboard,
});

const apiLogsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...apiLogsRoutesConfig.apiLogs,
});

const itemsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemRoutesConfig.items,
});

const itemCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemRoutesConfig.itemCreate,
});

const itemImportCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemRoutesConfig.itemImportCreate,
});

const itemImportUpdateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemRoutesConfig.itemImportUpdate,
});

const itemUpdateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemRoutesConfig.itemUpdate,
});

const itemMapListRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemMapRoutesConfig.itemMapList,
});

const itemMapCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemMapRoutesConfig.itemMapCreate,
});

const itemMapShopifyListRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemMapRoutesConfig.itemMapShopifyList,
});

const itemMapShopifyCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemMapRoutesConfig.itemMapShopifyCreate,
});

const itemMapShopifyV2ListRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemMapRoutesConfig.itemMapShopifyV2List,
});

const itemMapShopifyV2CreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...itemMapRoutesConfig.itemMapShopifyV2Create,
});

const arrivalsPlanRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...arrivalRoutesConfig.arrivalsPlan,
});

const arrivalsPlanUpdateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...arrivalRoutesConfig.arrivalsPlanUpdate,
});

const arrivalsHistoryRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...arrivalRoutesConfig.arrivalsHistory,
});

const arrivalsHistoryDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...arrivalRoutesConfig.arrivalsHistoryDetail,
});

const arrivalsCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...arrivalRoutesConfig.arrivalsCreate,
});

const arrivalsImportCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...arrivalRoutesConfig.arrivalsImportCreate,
});

const ordersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orders,
});

const orderCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderCreate,
});

const orderUpdateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderUpdate,
});

const orderImportCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderImportCreate,
});

const orderImportHistoryRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderImportHistory,
});

const orderImportResultRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderImportResult,
});

const orderIncludingCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderIncludingCreate,
});

const orderShippedListRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderShippedList,
});

const orderShippedDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...orderRoutesConfig.orderShippedDetail,
});

const deliveriesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...deliveryRoutesConfig.deliveries,
});

const deliveryCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...deliveryRoutesConfig.deliveryCreate,
});

const deliveryUpdateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...deliveryRoutesConfig.deliveryUpdate,
});

const deliveryImportCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...deliveryRoutesConfig.deliveryImportCreate,
});

const inventoryRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...inventoryRoutesConfig.inventory,
});

const inventorySpecificTimeRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...inventoryRoutesConfig.inventorySpecificTime,
});

const returnsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...returnsRoutesConfig.returns,
});

const billingsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billings,
});

const billingOnDeliveryRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingOnDelivery,
});

const billingOnDeliveryDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingOnDeliveryDetail,
});

const billingInvoiceDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingInvoiceDetail,
});

const billingOperationFeeB2CDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingOperationFeeB2CDetail,
});

const billingOperationFeeB2BDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingOperationFeeB2BDetail,
});

const billingStorageFeeDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingStorageFeeDetail,
});

const billingInboundFeeDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingInboundFeeDetail,
});

const billingOptionFeeDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingOptionFeeDetail,
});

const billingReturnFeeDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingReturnFeeDetail,
});

const billingOtherFeeDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...billingRoutesConfig.billingOtherFeeDetail,
});

const settingsChangePasswordRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsChangePassword,
});

const settingsProfileRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsProfile,
});

const settingsShopsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShops,
});

const settingsShopsCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsCreate,
});

const settingsShopsEditRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsEdit,
});

const settingsShopsApiShopifyRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiShopify,
});

const settingsShopsApiShopifyV2Route = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiShopifyV2,
});

const settingsShopsApiBaseRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiBase,
});

const settingsShopsApiBaseCallbackRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiBaseCallback,
});

const settingsShopsApiNextEngineRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiNextEngine,
});

const settingsShopsApiNextEngineCallbackRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiNextEngineCallback,
});

const settingsShopsApiTemuRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiTemu,
});

const settingsShopsApiCrossMallRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiCrossMall,
});

const settingsShopsApiEcCubeRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiEcCube,
});

const settingsShopsApiEcCubeCallbackRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiEcCubeCallback,
});

const settingsShopsApiShopserveRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiShopserve,
});

const settingsShopsApiMakeshopRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiMakeshop,
});

const settingsShopsApiEcforceRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiEcforce,
});

const settingsShopsApiFutureShopRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiFutureShop,
});

const settingsShopsApiYahooRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiYahoo,
});

const settingsShopsApiYahooCallbackRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiYahooCallback,
});

const settingsShopsApiRakutenRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiRakuten,
});

const settingsShopsApiQoo10Route = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiQoo10,
});

const settingsShopsApiColorMeRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiColorMe,
});

const settingsShopsApiColorMeCallbackRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsShopsApiColorMeCallback,
});

const settingsDeliveriesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveries,
});

const settingsDeliveriesCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveriesCreate,
});

const settingsDeliveriesEditRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveriesEdit,
});

const settingsDeliveriesBulkRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveriesBulk,
});

const settingsBlacklistsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsBlacklists,
});

const settingsBlacklistsCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsBlacklistsCreate,
});

const settingsBlacklistsBulkRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsBlacklistsBulk,
});

const settingsDeliveryMethodsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveryMethods,
});

const settingsDeliveryMethodsCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveryMethodsCreate,
});

const settingsDeliveryTimesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveryTimes,
});

const settingsDeliveryTimesCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsDeliveryTimesCreate,
});

const settingsPaymentMethodsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsPaymentMethods,
});

const settingsPaymentMethodsCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsPaymentMethodsCreate,
});

const settingsOrderTriggersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsOrderTriggers,
});

const settingsOrderTriggersCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsOrderTriggersCreate,
});

const settingsOrderTriggerEditRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsOrderTriggerEdit,
});

const settingsImportRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsImport,
});

const settingsImportEditRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsImportEdit,
});

const settingsExportRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsExport,
});

const settingsExportCreateRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsExportCreate,
});

const settingsExportEditRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  ...settingsRoutesConfig.settingsExportEdit,
});

export const routeTree = rootRoute.addChildren([
  authRoute,
  resetPasswordRoute,
  resetPasswordCompleteRoute,
  shopifyPartnerCallbackRoute,
  authenticatedRoute.addChildren([
    dashboardRoute,
    apiLogsRoute,
    itemsRoute,
    itemCreateRoute,
    itemImportCreateRoute,
    itemImportUpdateRoute,
    itemUpdateRoute,
    itemMapListRoute,
    itemMapCreateRoute,
    itemMapShopifyListRoute,
    itemMapShopifyCreateRoute,
    itemMapShopifyV2ListRoute,
    itemMapShopifyV2CreateRoute,
    arrivalsPlanRoute,
    arrivalsPlanUpdateRoute,
    arrivalsHistoryRoute,
    arrivalsHistoryDetailRoute,
    arrivalsCreateRoute,
    arrivalsImportCreateRoute,
    ordersRoute,
    orderCreateRoute,
    orderUpdateRoute,
    orderImportCreateRoute,
    orderImportHistoryRoute,
    orderImportResultRoute,
    orderIncludingCreateRoute,
    orderShippedListRoute,
    orderShippedDetailRoute,
    deliveriesRoute,
    deliveryCreateRoute,
    deliveryUpdateRoute,
    deliveryImportCreateRoute,
    inventoryRoute,
    inventorySpecificTimeRoute,
    returnsRoute,
    billingsRoute,
    billingOnDeliveryRoute,
    billingOnDeliveryDetailRoute,
    billingInvoiceDetailRoute,
    billingOperationFeeB2CDetailRoute,
    billingOperationFeeB2BDetailRoute,
    billingStorageFeeDetailRoute,
    billingInboundFeeDetailRoute,
    billingOptionFeeDetailRoute,
    billingReturnFeeDetailRoute,
    billingOtherFeeDetailRoute,
    settingsProfileRoute,
    settingsShopsRoute,
    settingsShopsCreateRoute,
    settingsShopsEditRoute,
    settingsShopsApiShopifyRoute,
    settingsShopsApiShopifyV2Route,
    settingsShopsApiBaseRoute,
    settingsShopsApiBaseCallbackRoute,
    settingsShopsApiNextEngineRoute,
    settingsShopsApiNextEngineCallbackRoute,
    settingsShopsApiTemuRoute,
    settingsShopsApiCrossMallRoute,
    settingsShopsApiEcCubeRoute,
    settingsShopsApiEcCubeCallbackRoute,
    settingsShopsApiShopserveRoute,
    settingsShopsApiMakeshopRoute,
    settingsShopsApiEcforceRoute,
    settingsShopsApiFutureShopRoute,
    settingsShopsApiYahooRoute,
    settingsShopsApiYahooCallbackRoute,
    settingsShopsApiRakutenRoute,
    settingsShopsApiQoo10Route,
    settingsShopsApiColorMeRoute,
    settingsShopsApiColorMeCallbackRoute,
    settingsDeliveriesRoute,
    settingsDeliveriesCreateRoute,
    settingsDeliveriesEditRoute,
    settingsDeliveriesBulkRoute,
    settingsBlacklistsRoute,
    settingsBlacklistsCreateRoute,
    settingsBlacklistsBulkRoute,
    settingsDeliveryMethodsRoute,
    settingsDeliveryMethodsCreateRoute,
    settingsDeliveryTimesRoute,
    settingsDeliveryTimesCreateRoute,
    settingsPaymentMethodsRoute,
    settingsPaymentMethodsCreateRoute,
    settingsOrderTriggersRoute,
    settingsOrderTriggersCreateRoute,
    settingsOrderTriggerEditRoute,
    settingsImportRoute,
    settingsImportEditRoute,
    settingsExportRoute,
    settingsExportCreateRoute,
    settingsExportEditRoute,
    settingsChangePasswordRoute,
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
