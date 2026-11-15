import type {
  ApiIntegrationSettingStatus,
  ECSiteCodeValue,
  ShipperSettingTypeCodeValue,
} from '../../../shared/constants/const';

export interface InternalGetShopRequestDto {
  offset: number;
  limit: number;
}

export interface InternalGetShopsResponseDto {
  shops: InternalShopSummaryDto[];
  totalCount: number;
}

export interface InternalShopSummaryDto {
  custShopCode: string;

  ecSiteCode: ECSiteCodeValue;

  ecSiteName: string;

  custShopName?: string | null;

  custShopStoreName?: string | null;

  autoOrderBundleFlag: boolean;

  giftFlagHideMoneyFlag: boolean;

  optimalTransporterExchangeFlag: boolean;

  delivSlipIssueMethodCode?: string | null;

  apiIntegrationSettingStatus: ApiIntegrationSettingStatus;

  ecApiGetOrderFlag: boolean;

  ecApiUpdateOrderFlag: boolean;

  ecApiUpdateStockFlag: boolean;
}

export interface InternalGetShopDetailDto {
  custShopCode: string;

  custShopName?: string | null;

  custShopStoreName?: string | null;

  ecSiteCode: ECSiteCodeValue;

  ecSiteName: string;

  shipperSettingTypeCode?: ShipperSettingTypeCodeValue | null;

  autoOrderBundleFlag?: boolean | null;

  receiptFlag?: boolean | null;

  delivSlipIssueMethodCode?: string | null;

  autoGiftSetFlag?: boolean | null;

  giftFlagHideMoneyFlag?: boolean | null;

  optimalTransporterExchangeFlag?: boolean | null;

  shipHoldByInputOrderMemoFlag?: boolean | null;

  shippingAddressNumberCheckFlag?: boolean | null;

  apiIntegrationSettingStatus: ApiIntegrationSettingStatus;

  ecApiGetOrderFlag: boolean;

  ecApiUpdateOrderFlag: boolean;

  ecApiUpdateStockFlag: boolean;
}

export interface InternalDeleteShopRequestDto {
  custShopCodes: string[];
}

export interface InternalDeleteShopResponseDto {
  custShopCode: string;
  deleted: boolean;
}

export interface InternalCreateShopRequestDto {
  ecSiteCode: string;
  ecSiteManagePageURL?: string | null;
  custShopName: string;
  phonetic?: string | null;
  custShopNameS: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string;
  address3?: string | null;
  phone: string;
  eMail?: string | null;
  shipperSettingTypeCode: string;
  autoOrderBundleFlag: boolean;
  giftFlagHideMoneyFlag: boolean;
  optimalTransporterExchangeFlag: boolean;
  delivSlipIssueMethodCode: string;
  custShopStoreName?: string | null;
}

export interface InternalCreateShopResponseDto {
  custShopCode: string;
}

export interface InternalGetShopDetailResponseDto {
  custShopCode: string;
  ecSiteCode: string;
  ecSiteName: string;
  isSkuProjectApplied: boolean;
  ecSiteManagePageURL: string | null;
  custShopName: string;
  phonetic: string | null;
  custShopNameS: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string;
  address3: string | null;
  phone: string;
  eMail: string | null;
  shipperSettingTypeCode: string;
  autoOrderBundleFlag: boolean;
  giftFlagHideMoneyFlag: boolean;
  optimalTransporterExchangeFlag: boolean;
  delivSlipIssueMethodCode: string;
  custShopStoreName: string | null;
  apiIntegrationSettingStatus: ApiIntegrationSettingStatus;
  ecApiGetOrderFlag: boolean;
  ecApiUpdateOrderFlag: boolean;
  ecApiUpdateStockFlag: boolean;
  updateDateTime: string;
}

export interface InternalUpdateShopRequestDto {
  ecSiteCode: string;
  ecSiteManagePageURL?: string | null;
  custShopName: string;
  phonetic?: string | null;
  custShopNameS: string;
  zipCode: string;
  prefName: string;
  address1: string;
  address2: string;
  address3?: string | null;
  phone: string;
  eMail?: string | null;
  shipperSettingTypeCode: string;
  autoOrderBundleFlag: boolean;
  giftFlagHideMoneyFlag: boolean;
  optimalTransporterExchangeFlag: boolean;
  delivSlipIssueMethodCode: string;
  custShopStoreName?: string | null;
  updateDateTime: string;
}

export interface InternalGetApiCredentialsShopifyResponseDto {
  shopDomain: string;
  accessToken: string;
  apiKey: string;
}

export interface InternalGetApiCredentialsShopifyV2ResponseDto {
  shopDomain: string;
  oauthConnected: boolean;
  billingEnabled: boolean;
  billingPurchaseStatus: string | null;
  billingPurchaseName: string | null;
  billingPurchasedAt: string | null;
  billingPrice: string | null;
  billingIsTest: boolean | null;
}

export interface InternalGetShopifyV2LaunchContextResponseDto {
  status: 'mapped' | 'unmapped' | 'duplicate' | 'forbidden';
  shopDomain: string;
  companyCode: string | null;
  custShopCode: string | null;
  oauthConnected: boolean;
  billingEnabled: boolean;
  billingPurchaseStatus: string | null;
}

export interface InternalRegisterApiCredentialsShopifyRequestDto {
  shopDomain: string;
  accessToken: string;
  apiKey: string;
}

export interface InternalGetApiCredentialsBaseResponseDto {
  authenticated: boolean;
}

export interface InternalRegisterApiCredentialsBaseRequestDto {
  authorizationCode: string;
}

export interface InternalRegisterColorMeAuthRequestDto {
  authorizationCode: string;
}

export interface InternalGetApiCredentialsNextEngineResponseDto {
  warehouseId?: string;
  warehouseName?: string;
  loginCompleted?: boolean;
  warehouseNotRegistered?: boolean;
}

export interface InternalRegisterApiCredentialsNextEngineRequestDto {
  uid: string;
  state: string;
}

export interface InternalGetNextEngineWarehousesResponseDto {
  warehouses: Array<{
    warehouseId: string;
    warehouseName: string;
  }>;
}

export interface InternalRegisterNextEngineWarehouseCredentialsRequestDto {
  warehouseId: string;
  warehouseName: string;
}

export interface InternalUpdateApiIntegrationSettingsRequestDto {
  apiGetOrderFlag: boolean;
  apiUpdateOrderFlag: boolean;
  apiUpdateStockFlag: boolean;
}

export interface InternalManualStockSyncRequestDto {
  targetDate: string;
}

export interface InternalGetApiCredentialsTemuResponseDto {
  accessToken: string;
}

export interface InternalRegisterApiCredentialsTemuRequestDto {
  accessToken: string;
}

export interface InternalGetApiCredentialsCrossMallResponseDto {
  apiKey: string;
  account: string;
}

export interface InternalRegisterApiCredentialsCrossMallRequestDto {
  apiKey: string;
  account: string;
}

export interface InternalGetApiCredentialsEcCubeResponseDto {
  /**
   * OAuth2 Client ID
   */
  oauth2ClientId?: string | null;
  /**
   * OAuth2 Client Secret
   */
  oauth2ClientSecret?: string | null;
  shopDomain?: string | null;
  adminURL?: string | null;
  authorizationEndpoint?: string | null;
}

export interface InternalAuthenticateEcCubeRequestDto {
  authorizationCode: string;
}

export interface InternalGetApiCredentialsShopserveResponseDto {
  shopId: string;
  managerAuthKey: string;
}

export interface InternalRegisterApiCredentialsShopserveRequestDto {
  shopId: string;
  managerAuthKey: string;
}

export interface InternalGetApiCredentialsMakeshopResponseDto {
  bearerToken: string;
}

export interface InternalRegisterApiCredentialsMakeshopRequestDto {
  bearerToken: string;
}

export interface InternalGetApiCredentialsMakeshopV2ResponseDto {
  shopId: string;
  hasBearerToken: boolean;
}

export interface InternalRegisterApiCredentialsMakeshopV2RequestDto {
  shopId: string;
}

export interface InternalGetApiCredentialsEcforceResponseDto {
  shopDomain?: string;
  authenticationToken?: string;
  stockLocationCode?: string;
}

export interface InternalRegisterApiCredentialsEcforceRequestDto {
  shopDomain: string;
  authenticationToken: string;
}

export interface InternalAuthenticateEcforceRequestDto {
  shopDomain: string;
  eMail: string;
  password: string;
}

export interface InternalGetApiCredentialsYahooResponseDto {
  sellerId: string;
  publicKey: string;
  publicKeyVersion: string;
  refreshTokenEndDate: string;
}

export interface InternalRegisterApiCredentialsYahooAuthRequestDto {
  authorizationCode: string;
}

export interface InternalRegisterApiCredentialsEcCubeRequestDto {
  oauth2RedirectUrl: string;
  oauth2ClientId: string;
  oauth2ClientSecret: string;
  shopDomain: string;
  adminURL: string;
}

export interface InternalRegisterApiCredentialsYahooRequestDto {
  sellerId: string;
  publicKey: string;
  publicKeyVersion: string;
}

export interface InternalGetApiCredentialsRakutenResponseDto {
  /**
   * serviceSecret
   */
  serviceSecret: string;
  /**
   * licenseKey
   */
  licenseKey: string;
  shopUrl: string;
  isSkuProjectApplied: boolean;
}

export interface InternalRegisterApiCredentialsRakutenRequestDto {
  /**
   * serviceSecret
   */
  serviceSecret: string;
  /**
   * licenseKey
   */
  licenseKey: string;
  shopUrl: string;
  isSkuProjectApplied: boolean;
}

export interface InternalQoo10AuthRequestDto {
  userId: string;
  password: string;
  apiKey: string;
}

export interface InternalGetQoo10CredentialsResponseDto {
  sellerAuthorizationKey: string;
}
