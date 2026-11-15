import * as yup from 'yup';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsShops from '../routes/shops';
import SettingsShopsApiBaseCallback from './routes/api-base-callback';
import SettingsShopsApiBase from './routes/api-base.$custShopCode';
import SettingsShopsApiColorMeCallback from './routes/api-colorme-callback';
import SettingsShopsApiColorMe from './routes/api-colorme.$custShopCode';
import SettingsShopsApiCrossMall from './routes/api-cross-mall.$custShopCode';
import SettingsShopsApiEcCubeCallback from './routes/api-ec-cube-callback';
import SettingsShopsApiEcCube from './routes/api-ec-cube.$custShopCode';
import SettingsShopsApiEcforce from './routes/api-ecforce.$custShopCode';
import SettingsShopsApiFutureShop from './routes/api-futureshop.$custShopCode';
import SettingsShopsApiMakeshop from './routes/api-makeshop.$custShopCode';
import SettingsShopsApiNextEngineCallback from './routes/api-next-engine-callback';
import SettingsShopsApiNextEngine from './routes/api-next-engine.$custShopCode';
import SettingsShopsApiQoo10 from './routes/api-qoo10.$custShopCode';
import SettingsShopsApiRakuten from './routes/api-rakuten.$custShopCode';
import SettingsShopsApiShopifyV2 from './routes/api-shopify-v2.$custShopCode';
import SettingsShopsApiShopify from './routes/api-shopify.$custShopCode';
import SettingsShopsApiShopserve from './routes/api-shopserve.$custShopCode';
import SettingsShopsApiTemu from './routes/api-temu.$custShopCode';
import SettingsShopsApiYahooCallback from './routes/api-yahoo-callback';
import SettingsShopsApiYahoo from './routes/api-yahoo.$custShopCode';
import SettingsShopsCreate from './routes/create';
import SettingsShopsEdit from './routes/edit.$custShopCode';
import ShopifyPartnerCallback from './routes/shopify-partner-callback';

const shopParamsValidation = (params: Record<string, unknown>) => ({
  custShopCode: yup.string().required().validateSync(params.custShopCode),
});

export const shopsRoutesConfig = {
  settingsShops: {
    path: PageDef[PageEnum.SETTINGS_SHOPS].path,
    component: SettingsShops,
  },
  settingsShopsCreate: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_CREATE].path,
    component: SettingsShopsCreate,
  },
  settingsShopsEdit: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_EDIT].path,
    component: SettingsShopsEdit,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiShopify: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPIFY].path,
    component: SettingsShopsApiShopify,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiShopifyV2: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPIFY_V2].path,
    component: SettingsShopsApiShopifyV2,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  shopifyPartnerCallback: {
    path: PageDef[PageEnum.SHOPIFY_PARTNER_CALLBACK].path,
    component: ShopifyPartnerCallback,
  },
  settingsShopsApiBase: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_BASE].path,
    component: SettingsShopsApiBase,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiBaseCallback: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_BASE_CALLBACK].path,
    component: SettingsShopsApiBaseCallback,
  },
  settingsShopsApiNextEngine: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE].path,
    component: SettingsShopsApiNextEngine,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiNextEngineCallback: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_NEXT_ENGINE_CALLBACK].path,
    component: SettingsShopsApiNextEngineCallback,
  },
  settingsShopsApiTemu: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_TEMU].path,
    component: SettingsShopsApiTemu,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiCrossMall: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_CROSS_MALL].path,
    component: SettingsShopsApiCrossMall,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiColorMe: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_COLOR_ME].path,
    component: SettingsShopsApiColorMe,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiColorMeCallback: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_COLOR_ME_CALLBACK].path,
    component: SettingsShopsApiColorMeCallback,
  },
  settingsShopsApiEcCube: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_EC_CUBE].path,
    component: SettingsShopsApiEcCube,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiEcCubeCallback: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_EC_CUBE_CALLBACK].path,
    component: SettingsShopsApiEcCubeCallback,
  },
  settingsShopsApiShopserve: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_SHOPSERVE].path,
    component: SettingsShopsApiShopserve,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiMakeshop: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_MAKESHOP].path,
    component: SettingsShopsApiMakeshop,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiEcforce: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_ECFORCE].path,
    component: SettingsShopsApiEcforce,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiFutureShop: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_FUTURESHOP].path,
    component: SettingsShopsApiFutureShop,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiYahoo: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_YAHOO].path,
    component: SettingsShopsApiYahoo,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiYahooCallback: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_YAHOO_CALLBACK].path,
    component: SettingsShopsApiYahooCallback,
  },
  settingsShopsApiRakuten: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_RAKUTEN].path,
    component: SettingsShopsApiRakuten,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
  settingsShopsApiQoo10: {
    path: PageDef[PageEnum.SETTINGS_SHOPS_API_QOO10].path,
    component: SettingsShopsApiQoo10,
    parseParams: shopParamsValidation,
    stringifyParams: ({ custShopCode }: { custShopCode: string }) => ({ custShopCode }),
  },
};
