import { ApiDef } from '../../../shared/constants/apiDef';
import AxiosUtil, { withErrorHandling } from '../../../utils/axiosUtil';
import { SearchUtil } from '../../../utils/searchUtil';
import type {
  InternalAuthenticateEcCubeRequestDto,
  InternalAuthenticateEcforceRequestDto,
  InternalCreateShopRequestDto,
  InternalCreateShopResponseDto,
  InternalDeleteShopRequestDto,
  InternalDeleteShopResponseDto,
  InternalGetApiCredentialsBaseResponseDto,
  InternalGetApiCredentialsCrossMallResponseDto,
  InternalGetApiCredentialsEcCubeResponseDto,
  InternalGetApiCredentialsEcforceResponseDto,
  InternalGetApiCredentialsMakeshopResponseDto,
  InternalGetApiCredentialsMakeshopV2ResponseDto,
  InternalGetApiCredentialsNextEngineResponseDto,
  InternalGetApiCredentialsRakutenResponseDto,
  InternalGetApiCredentialsShopifyResponseDto,
  InternalGetApiCredentialsShopifyV2ResponseDto,
  InternalGetApiCredentialsShopserveResponseDto,
  InternalGetApiCredentialsTemuResponseDto,
  InternalGetApiCredentialsYahooResponseDto,
  InternalGetNextEngineWarehousesResponseDto,
  InternalGetQoo10CredentialsResponseDto,
  InternalGetShopDetailResponseDto,
  InternalGetShopRequestDto,
  InternalGetShopifyV2LaunchContextResponseDto,
  InternalGetShopsResponseDto,
  InternalManualStockSyncRequestDto,
  InternalQoo10AuthRequestDto,
  InternalRegisterApiCredentialsBaseRequestDto,
  InternalRegisterApiCredentialsCrossMallRequestDto,
  InternalRegisterApiCredentialsEcCubeRequestDto,
  InternalRegisterApiCredentialsEcforceRequestDto,
  InternalRegisterApiCredentialsMakeshopRequestDto,
  InternalRegisterApiCredentialsMakeshopV2RequestDto,
  InternalRegisterApiCredentialsNextEngineRequestDto,
  InternalRegisterApiCredentialsRakutenRequestDto,
  InternalRegisterApiCredentialsShopifyRequestDto,
  InternalRegisterApiCredentialsShopserveRequestDto,
  InternalRegisterApiCredentialsTemuRequestDto,
  InternalRegisterApiCredentialsYahooAuthRequestDto,
  InternalRegisterApiCredentialsYahooRequestDto,
  InternalRegisterColorMeAuthRequestDto,
  InternalRegisterNextEngineWarehouseCredentialsRequestDto,
  InternalUpdateApiIntegrationSettingsRequestDto,
  InternalUpdateShopRequestDto,
} from './dto';

export const shopApi = {
  getShops: withErrorHandling(
    async (params: InternalGetShopRequestDto): Promise<InternalGetShopsResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString(params);
      const url = `${ApiDef.internal.settings.shops.list()}${queryString}`;

      const res = await AxiosUtil.get<InternalGetShopsResponseDto>(url);
      return res.data;
    },
    'Failed to fetch shops',
  ),
  createShop: withErrorHandling(
    async (params: InternalCreateShopRequestDto): Promise<InternalCreateShopResponseDto> => {
      const url = ApiDef.internal.settings.shops.create();

      const res = await AxiosUtil.post<InternalCreateShopResponseDto>(url, params);
      return res.data;
    },
    'Failed to create shop',
  ),
  deleteShops: withErrorHandling(
    async (
      params: InternalDeleteShopRequestDto,
    ): Promise<InternalDeleteShopResponseDto[] | null> => {
      const url = ApiDef.internal.settings.shops.delete();

      const res = await AxiosUtil.post<InternalDeleteShopResponseDto[] | null>(url, params);
      return res.data;
    },
    'Failed to delete shops',
  ),
  getShopDetail: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetShopDetailResponseDto> => {
      const url = ApiDef.internal.settings.shops.detail(custShopCode);
      const res = await AxiosUtil.get<InternalGetShopDetailResponseDto>(url);
      return res.data;
    },
    'Failed to fetch shop detail',
  ),
  updateShop: withErrorHandling(
    async (custShopCode: string, params: InternalUpdateShopRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.shops.update(custShopCode);
      await AxiosUtil.put<void>(url, params);
    },
    'Failed to update shop',
  ),
  getShopifyCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsShopifyResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.shopifyCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsShopifyResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Shopify credentials',
  ),
  registerShopifyCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsShopifyRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.shopifyCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Shopify credentials',
  ),
  getShopifyV2Credentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsShopifyV2ResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.shopifyV2Credentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsShopifyV2ResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Shopify credentials',
  ),
  getShopifyV2LaunchContext: withErrorHandling(
    async (shopDomain: string): Promise<InternalGetShopifyV2LaunchContextResponseDto> => {
      const url = `${ApiDef.internal.settings.shops.apiIntegration.shopifyV2LaunchContext()}?${new URLSearchParams(
        { shop: shopDomain },
      ).toString()}`;
      const res = await AxiosUtil.get<InternalGetShopifyV2LaunchContextResponseDto>(url, {
        skipUnauthorizedRedirect: true,
      });
      return res.data;
    },
    'Failed to fetch Shopify launch context',
  ),
  refreshShopifyV2Billing: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsShopifyV2ResponseDto> => {
      const url =
        ApiDef.internal.settings.shops.apiIntegration.shopifyV2RefreshBilling(custShopCode);
      const res = await AxiosUtil.post<InternalGetApiCredentialsShopifyV2ResponseDto>(url);
      return res.data;
    },
    'Failed to refresh Shopify billing',
  ),
  getBaseCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsBaseResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.baseCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsBaseResponseDto>(url);
      return res.data;
    },
    'Failed to fetch BASE credentials',
  ),
  registerBaseCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsBaseRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.baseAuth(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register BASE credentials',
  ),
  registerColorMeCredentials: withErrorHandling(
    async (custShopCode: string, params: InternalRegisterColorMeAuthRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.colorMeAuth(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Color Me credentials',
  ),
  getNextEngineCredentials: async (
    custShopCode: string,
  ): Promise<InternalGetApiCredentialsNextEngineResponseDto> => {
    const url = ApiDef.internal.settings.shops.apiIntegration.nextEngineCredentials(custShopCode);
    const res = await AxiosUtil.get<InternalGetApiCredentialsNextEngineResponseDto>(url);
    return res.data;
  },
  registerNextEngineCredentials: async (
    custShopCode: string,
    params: InternalRegisterApiCredentialsNextEngineRequestDto,
  ): Promise<void> => {
    const url = ApiDef.internal.settings.shops.apiIntegration.nextEngineAuth(custShopCode);
    const response = await AxiosUtil.post<void>(url, params, {
      validateStatus: (status) => status >= 200 && status < 300,
    });
    if (response.status >= 200 && response.status < 300) {
      return;
    }
    throw new Error(`Unexpected status code: ${response.status}`);
  },
  getNextEngineWarehouses: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetNextEngineWarehousesResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.nextEngineWarehouses(custShopCode);
      const res = await AxiosUtil.get<InternalGetNextEngineWarehousesResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Next Engine warehouses',
  ),
  registerNextEngineWarehouseCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterNextEngineWarehouseCredentialsRequestDto,
    ): Promise<void> => {
      const url =
        ApiDef.internal.settings.shops.apiIntegration.nextEngineWarehouseCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Next Engine warehouse credentials',
  ),
  updateIntegrationSettings: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalUpdateApiIntegrationSettingsRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.integrationSettings(custShopCode);
      await AxiosUtil.put<void>(url, params);
    },
    'Failed to update integration settings',
  ),
  deleteIntegrationSettings: withErrorHandling(async (custShopCode: string): Promise<void> => {
    const url = ApiDef.internal.settings.shops.apiIntegration.integrationSettings(custShopCode);
    await AxiosUtil.delete<void>(url);
  }, 'Failed to delete integration settings'),
  manualStockSync: withErrorHandling(
    async (custShopCode: string, params: InternalManualStockSyncRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.manualStockSync(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to execute manual stock sync',
  ),
  getTemuCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsTemuResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.temuCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsTemuResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Temu credentials',
  ),
  registerTemuCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsTemuRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.temuCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Temu credentials',
  ),
  getCrossMallCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsCrossMallResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.crossMallCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsCrossMallResponseDto>(url);
      return res.data;
    },
    'Failed to fetch CROSS MALL credentials',
  ),
  registerCrossMallCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsCrossMallRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.crossMallCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register CROSS MALL credentials',
  ),
  getEcCubeCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsEcCubeResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.ecCubeCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsEcCubeResponseDto>(url);
      return res.data;
    },
    'Failed to fetch EC-CUBE credentials',
  ),
  authenticateEcCube: withErrorHandling(
    async (custShopCode: string, params: InternalAuthenticateEcCubeRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.ecCubeAuth(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to authenticate EC-CUBE',
  ),
  registerEcCubeCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsEcCubeRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.ecCubeCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register EC-CUBE credentials',
  ),
  getShopserveCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsShopserveResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.shopserveCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsShopserveResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Shopserve credentials',
  ),
  registerShopserveCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsShopserveRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.shopserveCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Shopserve credentials',
  ),
  getMakeshopCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsMakeshopResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.makeshopCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsMakeshopResponseDto>(url);
      return res.data;
    },
    'Failed to fetch MakeShop credentials',
  ),
  registerMakeshopCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsMakeshopRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.makeshopCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register MakeShop credentials',
  ),
  getMakeshopV2Credentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsMakeshopV2ResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.makeshopV2Credentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsMakeshopV2ResponseDto>(url);
      return res.data;
    },
    'Failed to fetch MakeShop V2 credentials',
  ),
  registerMakeshopV2Credentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsMakeshopV2RequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.makeshopV2Credentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register MakeShop V2 credentials',
  ),
  getEcforceCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsEcforceResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.ecforceCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsEcforceResponseDto>(url);
      return res.data;
    },
    'Failed to fetch ecforce credentials',
  ),
  registerEcforceCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsEcforceRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.ecforceCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
  ),
  authenticateEcforce: withErrorHandling(
    async (custShopCode: string, params: InternalAuthenticateEcforceRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.ecforceAuth(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
  ),
  getYahooCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsYahooResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.yahooCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsYahooResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Yahoo credentials',
  ),
  registerYahooAuth: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsYahooAuthRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.yahooAuth(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to authenticate Yahoo API',
  ),
  registerYahooCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsYahooRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.yahooCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Yahoo credentials',
  ),
  getRakutenCredentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetApiCredentialsRakutenResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.rakutenCredentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetApiCredentialsRakutenResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Rakuten credentials',
  ),
  registerRakutenCredentials: withErrorHandling(
    async (
      custShopCode: string,
      params: InternalRegisterApiCredentialsRakutenRequestDto,
    ): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.rakutenCredentials(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to register Rakuten credentials',
  ),
  qoo10Auth: withErrorHandling(
    async (custShopCode: string, params: InternalQoo10AuthRequestDto): Promise<void> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.qoo10Auth(custShopCode);
      await AxiosUtil.post<void>(url, params);
    },
    'Failed to authenticate Qoo10 API',
  ),
  getQoo10Credentials: withErrorHandling(
    async (custShopCode: string): Promise<InternalGetQoo10CredentialsResponseDto> => {
      const url = ApiDef.internal.settings.shops.apiIntegration.qoo10Credentials(custShopCode);
      const res = await AxiosUtil.get<InternalGetQoo10CredentialsResponseDto>(url);
      return res.data;
    },
    'Failed to fetch Qoo10 credentials',
  ),
};
