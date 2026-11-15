import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import { blacklistsRoutesConfig } from './blacklists/route-config';
import { changePasswordRoutesConfig } from './changePassword/route-config';
import { deliveriesRoutesConfig } from './deliveries/route-config';
import { deliveryMethodsRoutesConfig } from './deliveryMethods/route-config';
import { deliveryTimesRoutesConfig } from './deliveryTimes/route-config';
import { exportRoutesConfig } from './export/route-config';
import { paymentMethodsRoutesConfig } from './paymentMethods/route-config';
import SettingsImport from './routes/import';
import SettingsImportEdit from './routes/importEdit.$importFormatID';
import SettingsOrderTriggerEdit from './routes/orderTriggerEdit.$triggerId';
import SettingsOrderTriggers from './routes/orderTriggers';
import SettingsOrderTriggersCreate from './routes/orderTriggersCreate';
import SettingsProfile from './routes/profile';
import { shopsRoutesConfig } from './shops/route-config';

export const settingsRoutesConfig = {
  settingsProfile: {
    path: PageDef[PageEnum.SETTINGS_PROFILE].path,
    component: SettingsProfile,
  },
  settingsChangePassword: {
    ...changePasswordRoutesConfig.settingsChangePassword,
  },
  settingsShops: {
    ...shopsRoutesConfig.settingsShops,
  },
  settingsShopsCreate: {
    ...shopsRoutesConfig.settingsShopsCreate,
  },
  settingsShopsEdit: {
    ...shopsRoutesConfig.settingsShopsEdit,
  },
  settingsShopsApiShopify: {
    ...shopsRoutesConfig.settingsShopsApiShopify,
  },
  settingsShopsApiShopifyV2: {
    ...shopsRoutesConfig.settingsShopsApiShopifyV2,
  },
  shopifyPartnerCallback: {
    ...shopsRoutesConfig.shopifyPartnerCallback,
  },
  settingsShopsApiBase: {
    ...shopsRoutesConfig.settingsShopsApiBase,
  },
  settingsShopsApiBaseCallback: {
    ...shopsRoutesConfig.settingsShopsApiBaseCallback,
  },
  settingsShopsApiNextEngine: {
    ...shopsRoutesConfig.settingsShopsApiNextEngine,
  },
  settingsShopsApiNextEngineCallback: {
    ...shopsRoutesConfig.settingsShopsApiNextEngineCallback,
  },
  settingsShopsApiTemu: {
    ...shopsRoutesConfig.settingsShopsApiTemu,
  },
  settingsShopsApiCrossMall: {
    ...shopsRoutesConfig.settingsShopsApiCrossMall,
  },
  settingsShopsApiColorMe: {
    ...shopsRoutesConfig.settingsShopsApiColorMe,
  },
  settingsShopsApiColorMeCallback: {
    ...shopsRoutesConfig.settingsShopsApiColorMeCallback,
  },
  settingsShopsApiEcCube: {
    ...shopsRoutesConfig.settingsShopsApiEcCube,
  },
  settingsShopsApiEcCubeCallback: {
    ...shopsRoutesConfig.settingsShopsApiEcCubeCallback,
  },
  settingsShopsApiShopserve: {
    ...shopsRoutesConfig.settingsShopsApiShopserve,
  },
  settingsShopsApiMakeshop: {
    ...shopsRoutesConfig.settingsShopsApiMakeshop,
  },
  settingsShopsApiEcforce: {
    ...shopsRoutesConfig.settingsShopsApiEcforce,
  },
  settingsShopsApiFutureShop: {
    ...shopsRoutesConfig.settingsShopsApiFutureShop,
  },
  settingsShopsApiYahoo: {
    ...shopsRoutesConfig.settingsShopsApiYahoo,
  },
  settingsShopsApiYahooCallback: {
    ...shopsRoutesConfig.settingsShopsApiYahooCallback,
  },
  settingsShopsApiRakuten: {
    ...shopsRoutesConfig.settingsShopsApiRakuten,
  },
  settingsShopsApiQoo10: {
    ...shopsRoutesConfig.settingsShopsApiQoo10,
  },
  settingsDeliveries: {
    ...deliveriesRoutesConfig.settingsDeliveries,
  },
  settingsDeliveriesCreate: {
    ...deliveriesRoutesConfig.settingsDeliveriesCreate,
  },
  settingsDeliveriesEdit: {
    ...deliveriesRoutesConfig.settingsDeliveriesEdit,
  },
  settingsDeliveriesBulk: {
    ...deliveriesRoutesConfig.settingsDeliveriesBulk,
  },
  settingsBlacklists: {
    ...blacklistsRoutesConfig.settingsBlacklists,
  },
  settingsBlacklistsCreate: {
    ...blacklistsRoutesConfig.settingsBlacklistsCreate,
  },
  settingsBlacklistsBulk: {
    ...blacklistsRoutesConfig.settingsBlacklistsBulk,
  },
  settingsDeliveryMethods: {
    ...deliveryMethodsRoutesConfig.settingsDeliveryMethods,
  },
  settingsDeliveryMethodsCreate: {
    ...deliveryMethodsRoutesConfig.settingsDeliveryMethodsCreate,
  },
  settingsDeliveryTimes: {
    ...deliveryTimesRoutesConfig.settingsDeliveryTimes,
  },
  settingsDeliveryTimesCreate: {
    ...deliveryTimesRoutesConfig.settingsDeliveryTimesCreate,
  },
  settingsPaymentMethods: {
    ...paymentMethodsRoutesConfig.settingsPaymentMethods,
  },
  settingsPaymentMethodsCreate: {
    ...paymentMethodsRoutesConfig.settingsPaymentMethodsCreate,
  },
  settingsOrderTriggers: {
    path: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path,
    component: SettingsOrderTriggers,
  },
  settingsOrderTriggersCreate: {
    path: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS_CREATE].path,
    component: SettingsOrderTriggersCreate,
  },
  settingsOrderTriggerEdit: {
    path: PageDef[PageEnum.SETTINGS_ORDER_TRIGGER_EDIT].path,
    component: SettingsOrderTriggerEdit,
    parseParams: (params: Record<string, unknown>) => {
      const triggerId = params.triggerId;
      if (typeof triggerId !== 'string') {
        throw new Error('triggerId is required');
      }
      return { triggerId };
    },
    stringifyParams: ({ triggerId }: { triggerId: string }) => ({ triggerId }),
  },
  settingsImport: {
    path: PageDef[PageEnum.SETTINGS_IMPORT].path,
    component: SettingsImport,
  },
  settingsImportEdit: {
    path: PageDef[PageEnum.SETTINGS_IMPORT_EDIT].path,
    component: SettingsImportEdit,
    parseParams: (params: Record<string, unknown>) => {
      const importFormatID = params.importFormatID;
      if (typeof importFormatID !== 'string') {
        throw new Error('importFormatID is required');
      }
      return { importFormatID };
    },
    stringifyParams: ({ importFormatID }: { importFormatID: string }) => ({ importFormatID }),
  },
  settingsExport: {
    ...exportRoutesConfig.settingsExport,
  },
  settingsExportCreate: {
    ...exportRoutesConfig.settingsExportCreate,
  },
  settingsExportEdit: {
    ...exportRoutesConfig.settingsExportEdit,
  },
};
