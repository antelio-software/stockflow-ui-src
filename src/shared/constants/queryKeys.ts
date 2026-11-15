export const queryKeys = {
  auth: {
    session: ['auth-session'] as const,
    companies: () => ['auth', 'companies'] as const,
  },
  dashboard: {
    summary: () => ['dashboard', 'summary'] as const,
    importantNews: () => ['dashboard', 'importantNews'] as const,
    updateInfo: () => ['dashboard', 'updateInfo'] as const,
    all: () => ['dashboard'] as const,
  },
  apiLogs: {
    list: (params: { offset?: number; limit?: number }) => ['apiLogs', 'list', params] as const,
  },
  items: {
    list: <TCondition extends object>(condition: TCondition) => ['items', condition] as const,
    detail: (itemNo: string) => ['items', itemNo] as const,
    all: () => ['items'] as const,
  },
  orders: {
    list: <TCondition extends object>(condition: TCondition) => ['orders', condition] as const,
    detail: (orderNo: string) => ['orders', orderNo] as const,
    importHistory: <TParams extends object>(params: TParams) =>
      ['orders', 'importHistory', params] as const,
    importResult: (batchNo: string) => ['orders', 'importResult', batchNo] as const,
    all: () => ['orders'] as const,
    including: {
      list: <TParams extends object>(params: TParams) => ['orders', 'including', params] as const,
      all: () => ['orders', 'including'] as const,
    },
    shipped: {
      list: <TParams extends object>(params: TParams) => ['orders', 'shipped', params] as const,
      all: () => ['orders', 'shipped'] as const,
    },
  },
  itemMaps: {
    list: <TParams extends object>(params: TParams) => ['itemMaps', params] as const,
    all: () => ['itemMaps'] as const,
  },
  deliveries: {
    list: <TParams extends object>(params: TParams) => ['deliveries', params] as const,
    detail: (params: { orderNo: string; custShopCode: string }) =>
      ['deliveries', 'detail', params.orderNo, params.custShopCode] as const,
    all: () => ['deliveries'] as const,
  },
  inventory: {
    list: <TCondition extends object>(condition: TCondition) => ['inventory', condition] as const,
    all: () => ['inventory'] as const,
  },
  inventorySpecificTime: {
    list: <TCondition extends object>(condition: TCondition) =>
      ['inventorySpecificTime', condition] as const,
    all: () => ['inventorySpecificTime'] as const,
  },
  billing: {
    invoice: {
      list: <TParams extends object>(params: TParams) =>
        ['billing', 'invoice', 'list', params] as const,
      detail: (yearMonth: string) => ['billing', 'invoice', 'detail', yearMonth] as const,
      all: () => ['billing', 'invoice'] as const,
    },
    fee: {
      detail: <TParams extends object>(params: TParams) =>
        ['billing', 'fee', 'detail', params] as const,
      all: () => ['billing', 'fee'] as const,
    },
    all: () => ['billing'] as const,
  },
  returns: {
    list: <TCondition extends object>(condition: TCondition) => ['returns', condition] as const,
    all: () => ['returns'] as const,
  },
  arrival: {
    plans: <TCondition extends object>(condition: TCondition) =>
      ['arrival', 'plans', condition] as const,
    history: <TCondition extends object>(condition: TCondition) =>
      ['arrival', 'history', condition] as const,
    all: () => ['arrival'] as const,
  },
  settings: {
    shops: {
      list: <TParams extends object>(params: TParams) => ['settings', 'shops', params] as const,
      detail: (custShopCode: string) => ['settings', 'shops', 'detail', custShopCode] as const,
      all: () => ['settings', 'shops'] as const,
      apiIntegration: {
        shopifyCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'shopifyCredentials', custShopCode] as const,
        shopifyV2Credentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'shopifyV2Credentials', custShopCode] as const,
        shopifyV2LaunchContext: (shopDomain: string) =>
          ['settings', 'shops', 'apiIntegration', 'shopifyV2LaunchContext', shopDomain] as const,
        baseCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'baseCredentials', custShopCode] as const,
        nextEngineCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'nextEngineCredentials', custShopCode] as const,
        nextEngineWarehouses: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'nextEngineWarehouses', custShopCode] as const,
        temuCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'temuCredentials', custShopCode] as const,
        crossMallCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'crossMallCredentials', custShopCode] as const,
        ecCubeCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'ecCubeCredentials', custShopCode] as const,
        shopserveCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'shopserveCredentials', custShopCode] as const,
        makeshopCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'makeshopCredentials', custShopCode] as const,
        makeshopV2Credentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'makeshopV2Credentials', custShopCode] as const,
        yahooCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'yahooCredentials', custShopCode] as const,
        rakutenCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'rakutenCredentials', custShopCode] as const,
        qoo10Credentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'qoo10Credentials', custShopCode] as const,
        ecforceCredentials: (custShopCode: string) =>
          ['settings', 'shops', 'apiIntegration', 'ecforceCredentials', custShopCode] as const,
      },
    },
    suppliers: (companyCode: string | null) => ['settings', 'suppliers', companyCode] as const,
    transporters: {
      listAll: () => ['settings', 'transporters'] as const,
      listBToB: () => ['settings', 'transporters-b2b'] as const,
      listBToC: () => ['settings', 'transporters-b2c'] as const,
    },
    deliveryTimes: (transporterCode?: string | null) =>
      ['settings', 'deliveryTimes', transporterCode ?? ''] as const,
    exportSettings: {
      list: <TParams extends object>(params: TParams = {} as TParams) =>
        ['settings', 'exportSettings', params] as const,
      detail: (exportFormatID: string) =>
        ['settings', 'exportSettings', 'detail', exportFormatID] as const,
      all: () => ['settings', 'exportSettings'] as const,
    },
    csvFormats: {
      list: () => ['settings', 'csvFormats'] as const,
    },
    blacklists: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'blacklists', params] as const,
      all: () => ['settings', 'blacklists'] as const,
    },
    deliveryMethods: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'deliveryMethods', params] as const,
      commonTransporters: () => ['settings', 'deliveryMethods', 'commonTransporters'] as const,
      all: () => ['settings', 'deliveryMethods'] as const,
    },
    paymentMethods: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'paymentMethods', params] as const,
      commonPaymentMethods: () => ['settings', 'paymentMethods', 'commonPaymentMethods'] as const,
      all: () => ['settings', 'paymentMethods'] as const,
    },
    deliveryTimeExchanges: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'deliveryTimeExchanges', params] as const,
      commonDeliveryTimes: () =>
        ['settings', 'deliveryTimeExchanges', 'commonDeliveryTimes'] as const,
      all: () => ['settings', 'deliveryTimeExchanges'] as const,
    },
    ecCustomers: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'ecCustomers', params] as const,
      detail: (ecCustomerCode: string) =>
        ['settings', 'ecCustomers', 'detail', ecCustomerCode] as const,
      all: () => ['settings', 'ecCustomers'] as const,
    },
    orderTriggers: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'orderTriggers', params] as const,
      all: () => ['settings', 'orderTriggers'] as const,
    },
    importSettings: {
      list: <TParams extends object>(params: TParams) =>
        ['settings', 'importSettings', 'list', params] as const,
      detail: (importFormatID: string) =>
        ['settings', 'importSettings', 'detail', importFormatID] as const,
      all: () => ['settings', 'importSettings'] as const,
    },
  },
  profile: ['profile'] as const,
  systemMasters: {
    itemTypes: () => ['systemMasters', 'itemTypes'] as const,
    itemGroups: () => ['systemMasters', 'itemGroups'] as const,
    ecSites: () => ['systemMasters', 'ecSites'] as const,
    siteCodes: () => ['systemMasters', 'siteCodes'] as const,
    transporterCodes: () => ['systemMasters', 'transporterCodes'] as const,
    arrivalTransporterTypeCodes: () => ['systemMasters', 'arrivalTransporterTypeCodes'] as const,
    prefNames: () => ['systemMasters', 'prefNames'] as const,
    ecOrderStateCodes: () => ['systemMasters', 'ecOrderStateCodes'] as const,
    optionWrappingCodes: () => ['systemMasters', 'optionWrappingCodes'] as const,
    transporterCodesB2B: () => ['systemMasters', 'transporterCodesB2B'] as const,
    transporterCodesB2C: () => ['systemMasters', 'transporterCodesB2C'] as const,
    delivSlipIssueMethods: () => ['systemMasters', 'delivSlipIssueMethods'] as const,
    deliveryTimes: (transporterCode?: string | null) =>
      ['systemMasters', 'deliveryTimes', transporterCode ?? ''] as const,
    paymentMethods: () => ['systemMasters', 'paymentMethods'] as const,
    /** Pass no args to get the query key prefix (e.g. for invalidating all itemNo searches). */
    itemNo: (params?: { limit: number; offset: number; itemNo?: string; itemName?: string }) =>
      params === undefined
        ? (['systemMasters', 'itemNo'] as const)
        : (['systemMasters', 'itemNo', params] as const),
    itemNoNonSetItem: () => ['systemMasters', 'itemNoNonSetItem'] as const,
  },
} as const;
