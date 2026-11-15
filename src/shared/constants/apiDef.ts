export const ApiDef = {
  internal: {
    auth: {
      signin: () => '/auth/login',
      signup: () => '/auth/create-user',
      forgotPassword: () => '/auth/forgot-password',
      resetPassword: () => '/auth/reset-password',
      changePassword: () => '/auth/password',
      checkSession: () => '/account-info/company-to-display-first',
      companies: () => '/account-info/companies',
      logout: () => '/auth/logout',
    },
    dashboard: {
      transactionSummary: () => '/summary/transaction',
      importantNews: () => '/hubspot/important-news',
      updateInfo: () => '/hubspot/update-info',
    },
    apiLogs: {
      list: () => '/ec-api/logs',
    },
    item: {
      list: () => '/items',
      create: () => '/items',
      detail: (itemNo: string) => `/items/${itemNo}`,
      update: (itemNo: string) => `/items/${itemNo}`,
      bulkDelete: () => '/items/delete/bulk',
      csvExport: () => '/items/csv/export',
      csvExportForUpsert: () => '/items/csv/export/for-upsert',
      csvImportCreate: () => '/items/csv/import/create',
      csvImportUpsert: () => '/items/csv/import/upsert',
    },
    order: {
      list: () => '/ec-orders',
      create: () => '/ec-orders',
      detail: () => '/ec-orders/detail',
      deleteDetail: (ecId: string) => `/ec-orders/detail/${ecId}`,
      update: () => '/ec-orders/update',
      delete: () => '/ec-orders/delete',
      bulkDelete: () => '/ec-orders/delete/bulk',
      waitForConfirm: () => '/ec-orders/wait-for-confirm',
      receipt: {
        upsert: () => '/ec-orders/receipts/upsert',
      },
      csvExport: () => '/ec-orders/csv/export',
      csvImportRequest: () => '/ec-orders/csv/import/request',
      csvImportExecute: () => '/ec-orders/csv/import/execute',
      csvImportTemplate: (importFormatId: string) =>
        `/ec-orders/csv/import/format/${importFormatId}`,
      csvImportResults: () => '/ec-orders/csv/import/results/list',
      csvImportResultDetail: (batchNo: string) => `/ec-orders/csv/import/results/${batchNo}`,
      includingList: () => '/ec-orders/including/list',
      includingEntry: () => '/ec-orders/including/entry',
      shipped: {
        list: () => '/shipped',
        csvExport: () => '/shipped/csv/export',
        delivSlipPdf: (custShopCode: string, orderNo: string) =>
          `/shipped/delivslip/${encodeURIComponent(custShopCode)}/${encodeURIComponent(orderNo)}/pdf`,
      },
    },
    itemMap: {
      list: () => '/item-maps',
      create: () => '/item-maps',
      detail: (itemMapId: string) => `/item-maps/${itemMapId}`,
      update: (itemMapId: string) => `/item-maps/${itemMapId}`,
      updateBulk: () => '/item-maps/update',
      delete: () => '/item-maps',
      csvList: () => '/item-maps/csv/list',
      csvListShopserve: () => '/item-maps/csv/list/shopserve',
      csvListYahoo: () => '/item-maps/csv/list/yahoo',
      csvListMakeshop: () => '/item-maps/csv/list/makeshop',
      csvListQoo10: () => '/item-maps/csv/list/qoo10',
      csvListRakuten: () => '/item-maps/csv/list/rakuten',
      csvListRakutenSku: () => '/item-maps/csv/list/rakuten-sku',
      ecSiteApiList: () => '/item-maps/ec-site-api/list',
    },
    delivery: {
      instructions: {
        list: () => '/deliveries',
        create: () => '/deliveries',
        delete: (orderNo: string) => `/deliveries/${orderNo}`,
        bulkDelete: () => '/deliveries/delete/bulk',
        csvExport: () => '/deliveries/csv/export',
      },
      csvImport: () => '/deliveries/csv/import',
    },
    inventory: {
      list: () => '/inventories',
      csvExport: () => '/inventories/csv/export',
      history: () => '/inventories/history',
      historyCsvExport: () => '/inventories/history/csv/export',
    },
    billing: {
      invoice: {
        list: () => '/invoices',
        detail: (yearMonth: string) => `/invoices/${yearMonth}`,
        download: (yearMonth: string) => `/invoices/${yearMonth}/pdf`,
      },
      cod: {
        list: () => '/invoices-cod',
        detail: (yearMonth: string) => `/invoices-cod/${yearMonth}`,
        pdf: (yearMonth: string) => `/invoices-cod/${yearMonth}/pdf`,
        exportCsv: (yearMonth: string) => `/invoices-cod/${yearMonth}/csv/export`,
      },
      fee: {
        detail: (yearMonth: string, feeType: string) =>
          `/billing/invoices/${yearMonth}/fees/${feeType}`,
        export: (yearMonth: string, feeType: string) =>
          `/billing/invoices/${yearMonth}/fees/${feeType}/export`,
        operationFeeB2C: (yearMonth: string) => `/invoices/${yearMonth}/operation-fee-b2c`,
        exportOperationFeeB2C: (yearMonth: string) =>
          `/invoices/${yearMonth}/operation-fee-b2c/csv/export`,
        operationFeeB2B: (yearMonth: string) => `/invoices/${yearMonth}/operation-fee-b2b`,
        exportOperationFeeB2B: (yearMonth: string) =>
          `/invoices/${yearMonth}/operation-fee-b2b/csv/export`,
        storageFee: (yearMonth: string) => `/invoices/${yearMonth}/storage-fee`,
        exportStorageFee: (yearMonth: string) => `/invoices/${yearMonth}/storage-fee/csv/export`,
        inboundFee: (yearMonth: string) => `/invoices/${yearMonth}/inbound-fee`,
        exportInboundFee: (yearMonth: string) => `/invoices/${yearMonth}/inbound-fee/csv/export`,
        optionFee: (yearMonth: string) => `/invoices/${yearMonth}/option-fee`,
        exportOptionFee: (yearMonth: string) => `/invoices/${yearMonth}/option-fee/csv/export`,
        returnFee: (yearMonth: string) => `/invoices/${yearMonth}/return-fee`,
        exportReturnFee: (yearMonth: string) => `/invoices/${yearMonth}/return-fee/csv/export`,
        otherFee: (yearMonth: string) => `/invoices/${yearMonth}/other-fee`,
        exportOtherFee: (yearMonth: string) => `/invoices/${yearMonth}/other-fee/csv/export`,
      },
    },
    returns: {
      list: () => '/returned',
      csvExport: () => '/returned/csv/export',
    },
    arrival: {
      list: () => '/item-po/inbound',
      cancel: () => '/item-po/inbound/cancel',
      create: () => '/item-po/inbound',
      update: (itemPONo: string) => `/item-po/inbound/${itemPONo}`,
      csvImport: () => '/item-po/inbound/csv/import',
      csvExportPlans: () => '/item-po/inbound/csv/export/plans',
      csvExportArrivals: () => '/item-po/inbound/csv/export/arrivals',
      itemLabel: {
        download: () => '/item-po/inbound/item-label/download',
      },
      poLabel: {
        downloadSingle: () => '/item-po/inbound/po-label/single-item/download',
        downloadMulti: () => '/item-po/inbound/po-label/multi-items/download',
        cancel: () => '/item-po/inbound/po-label/cancel',
      },
    },
    settings: {
      shops: {
        list: () => '/shops',
        create: () => '/shops',
        detail: (custShopCode: string) => `/shops/${custShopCode}`,
        update: (custShopCode: string) => `/shops/${custShopCode}`,
        delete: () => '/shops/delete',
        apiIntegration: {
          shopifyCredentials: (custShopCode: string) =>
            `/ec-api/shopify/credentials/${custShopCode}`,
          shopifyV2Credentials: (custShopCode: string) =>
            `/ec-api/shopify-v2/credentials/${custShopCode}`,
          shopifyV2LaunchContext: () => '/ec-api/shopify-v2/launch-context',
          shopifyV2BeginAuth: '/ec-api/shopify-v2/auth/begin',
          shopifyV2BeginBilling: '/ec-api/shopify-v2/billing/begin',
          shopifyV2RefreshBilling: (custShopCode: string) =>
            `/ec-api/shopify-v2/billing/refresh/${custShopCode}`,
          baseAuth: (custShopCode: string) => `/ec-api/base/auth/${custShopCode}`,
          baseCredentials: (custShopCode: string) => `/ec-api/base/credentials/${custShopCode}`,
          colorMeAuth: (custShopCode: string) => `/ec-api/color-me/auth/${custShopCode}`,
          nextEngineAuth: (custShopCode: string) => `/ec-api/next-engine/auth/${custShopCode}`,
          nextEngineCredentials: (custShopCode: string) =>
            `/ec-api/next-engine/credentials/${custShopCode}`,
          nextEngineWarehouses: (custShopCode: string) =>
            `/ec-api/next-engine/warehouses/${custShopCode}`,
          nextEngineWarehouseCredentials: (custShopCode: string) =>
            `/ec-api/next-engine/credentials/${custShopCode}`,
          temuCredentials: (custShopCode: string) => `/ec-api/temu/credentials/${custShopCode}`,
          crossMallCredentials: (custShopCode: string) =>
            `/ec-api/cross-mall/credentials/${custShopCode}`,
          ecCubeCredentials: (custShopCode: string) =>
            `/ec-api/ec-cube/credentials/${custShopCode}`,
          ecCubeAuth: (custShopCode: string) => `/ec-api/ec-cube/auth/${custShopCode}`,
          shopserveCredentials: (custShopCode: string) =>
            `/ec-api/shopserve/credentials/${custShopCode}`,
          makeshopCredentials: (custShopCode: string) =>
            `/ec-api/makeshop/credentials/${custShopCode}`,
          makeshopV2Credentials: (custShopCode: string) =>
            `/ec-api/makeshopV2/credentials/${custShopCode}`,
          ecforceCredentials: (custShopCode: string) =>
            `/ec-api/ecforce/credentials/${custShopCode}`,
          ecforceAuth: (custShopCode: string) => `/ec-api/ecforce/auth/${custShopCode}`,
          yahooCredentials: (custShopCode: string) => `/ec-api/yahoo/credentials/${custShopCode}`,
          yahooAuth: (custShopCode: string) => `/ec-api/yahoo/auth/${custShopCode}`,
          rakutenCredentials: (custShopCode: string) =>
            `/ec-api/rakuten/credentials/${custShopCode}`,
          qoo10Auth: (custShopCode: string) => `/ec-api/qoo10/auth/${custShopCode}`,
          qoo10Credentials: (custShopCode: string) => `/ec-api/qoo10/credentials/${custShopCode}`,
          integrationSettings: (custShopCode: string) =>
            `/ec-api/integration-settings/${custShopCode}`,
          manualStockSync: (custShopCode: string) => `/ec-api/manual-stock-sync/${custShopCode}`,
        },
      },
      suppliers: {
        list: () => '/master/supplier-code',
      },
      transporters: {
        listAll: () => '/master/transporter-code',
        listBToB: () => '/master/transporter-code-b2b',
        listBToC: () => '/master/transporter-code-b2c',
      },
      csvFormats: {
        list: () => '/ec-orders/csv/import/format',
      },
      deliveryTimes: {
        list: (transporterCode: string) =>
          `/master/delivery-time?${new URLSearchParams({ transporterCode }).toString()}`,
      },
      deliveryTimeExchanges: {
        list: () => '/import-exchange/delivery-times',
        commonDeliveryTimes: () => '/import-exchange/common/delivery-times',
        create: () => '/import-exchange/delivery-times',
        delete: () => '/import-exchange/delivery-times/delete',
      },
      blacklists: {
        list: () => '/blacklist',
        create: () => '/blacklist',
        delete: () => '/blacklist/delete',
        export: () => '/blacklist/csv/export',
        csvImport: () => '/blacklist/csv/import',
      },
      deliveryMethods: {
        list: () => '/import-exchange/transporters',
        commonTransporters: () => '/import-exchange/common/transporters',
        create: () => '/import-exchange/transporters',
        delete: () => '/import-exchange/transporters/delete',
      },
      ecCustomers: {
        list: () => '/ec-customers',
        create: () => '/ec-customers',
        detail: (ecCustomerCode: string) => `/ec-customers/${ecCustomerCode}`,
        update: (ecCustomerCode: string) => `/ec-customers/${ecCustomerCode}`,
        csvImport: () => '/ec-customers/csv/import',
        idAutoNumbering: () => '/ec-customers/id-auto-numbering',
      },
      paymentMethods: {
        list: () => '/import-exchange/payment-methods',
        commonPaymentMethods: () => '/import-exchange/common/payment-methods',
        create: () => '/import-exchange/payment-methods',
        delete: () => '/import-exchange/payment-methods/delete',
      },
      packingOptions: {
        list: () => '/master/option-wrapping-code',
      },
      accountSettings: {
        get: () => '/account-settings',
        update: () => '/account-settings',
      },
      orderTriggers: {
        list: () => '/ec-order-triggers',
        detail: (triggerId: number) => `/ec-order-triggers/${triggerId}`,
        create: () => '/ec-order-triggers',
        update: (triggerId: number) => `/ec-order-triggers/${triggerId}`,
        updateEnabled: (triggerId: number) => `/ec-order-triggers/${triggerId}/update-enabled`,
        deleteBulk: () => '/ec-order-triggers/delete/bulk',
        master: {
          conditionConcatType: () => '/ec-order-triggers/master/condition-concat-type',
          condition: () => '/ec-order-triggers/master/condition',
          subject: () => '/ec-order-triggers/master/subject',
          action: () => '/ec-order-triggers/master/action',
        },
      },
      importSettings: {
        list: () => '/import-settings',
        detail: (importFormatID: string) => `/import-settings/${importFormatID}`,
        create: () => '/import-settings',
        update: (importFormatID: string) => `/import-settings/${importFormatID}`,
        delete: () => '/import-settings/delete',
        parseFileHeader: () => '/import-settings/parse-file-header',
      },
    },
    exportSettings: {
      list: () => '/export-settings',
      detail: (exportFormatID: string) => `/export-settings/${exportFormatID}`,
      create: () => '/export-settings',
      update: (exportFormatID: string) => `/export-settings/${exportFormatID}`,
      delete: () => '/export-settings/delete',
    },
    systemMasters: {
      itemTypes: () => '/master/item-type-code',
      itemGroups: () => '/master/item-group-code',
      ecSites: () => '/master/ec-site',
      siteCodes: () => '/master/site-code',
      transporterCodes: () => '/master/transporter-code',
      arrivalTransporterTypeCodes: () => '/master/arrival-transporter-type-code',
      prefNames: () => '/master/pref-name',
      ecOrderStateCodes: () => '/master/ec-order-state-code',
      optionWrappingCodes: () => '/master/option-wrapping-code',
      transporterCodesB2B: () => '/master/transporter-code-b2b',
      transporterCodesB2C: () => '/master/transporter-code-b2c',
      delivSlipIssueMethods: () => '/master/deliv-slip-issue-method',
      deliveryTimes: (transporterCode: string) =>
        `/master/delivery-time?${new URLSearchParams({ transporterCode }).toString()}`,
      paymentMethods: () => '/master/payment-method',
      itemNo: (params: { limit: number; offset: number; itemNo?: string; itemName?: string }) => {
        const query = new URLSearchParams({
          limit: String(params.limit),
          offset: String(params.offset),
        });
        if (params.itemNo) query.set('itemNo', params.itemNo);
        if (params.itemName) query.set('itemName', params.itemName);
        return `/master/item-no?${query.toString()}`;
      },
      itemNoNonSetItem: () => '/master/item-no-non-set-item',
      zipCheck: () => '/master/zip-check',
    },
  },
};
