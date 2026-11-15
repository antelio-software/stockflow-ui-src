import * as XLSX from 'xlsx';
import { EC_SITE_CODE } from '../../shared/constants/const';
import type { CreateItemMapFormType } from './form';

export interface EcImportConfig {
  dataImportOnly?: boolean;
  apiImportOnly?: boolean;
  layout?: 'default' | 'stockflow';
  fileFormat: 'csv' | 'excel';
  acceptExtensions: string;
  label: string;
  placeholder: string;
  showTemplateDownload: boolean;
  columnMapping: {
    ecItemNo: string;
    ecItemSKUNo: string;
  };
}

const defaultConfig: EcImportConfig = {
  dataImportOnly: false,
  layout: 'default',
  fileFormat: 'csv',
  acceptExtensions: '.csv',
  label: 'item.map-create:form.csvFile.label',
  placeholder: 'item.map-create:form.csvFile.placeholder',
  showTemplateDownload: true,
  columnMapping: {
    ecItemNo: 'ecItemNo',
    ecItemSKUNo: 'ecItemSKUNo',
  },
};

export const ecImportConfigs: Partial<Record<string, EcImportConfig>> = {
  [EC_SITE_CODE.TEMU]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'excel',
    acceptExtensions: '.xlsx,.xls',
    label: 'Temu Item data file (Excel)',
    placeholder: 'Item data file exported from Temu Seller Center',
    showTemplateDownload: false,
    columnMapping: {
      ecItemNo: 'Item ID',
      ecItemSKUNo: 'SKU ID',
    },
  },
  [EC_SITE_CODE.BASE]: {
    apiImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.SHOPIFY]: {
    apiImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.COLOR_ME]: {
    apiImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.SHOPIFY_V2]: {
    apiImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.FUTURESHOP]: {
    apiImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.SHOP_SERVE]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.YAHOO]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.QOO10]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.NEXT_ENGINE]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.CROSS_MALL]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.MAKE_SHOP]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.MAKE_SHOP_V2]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  [EC_SITE_CODE.RAKUTEN]: {
    dataImportOnly: true,
    layout: 'default',
    fileFormat: 'csv',
    acceptExtensions: '.csv',
    label: 'item.map-create:form.csvFile.label',
    placeholder: 'item.map-create:form.csvFile.placeholder',
    showTemplateDownload: true,
    columnMapping: {
      ecItemNo: 'ecItemNo',
      ecItemSKUNo: 'ecItemSKUNo',
    },
  },
  // [EC_SITE_CODE.AMAZON]: {
  //   dataImportOnly: true,
  //   fileFormat: 'excel',
  //   acceptExtensions: '.xlsx,.xls,.csv',
  //   showTemplateDownload: false,
  //   columnMapping: {
  //     ecItemNo: 'ASIN',
  //     ecItemSKUNo: 'SKU',
  //   },
  // },
};

export const getEcImportConfig = (
  ecSiteCode?: string,
  opts?: { apiAvailable?: boolean },
): EcImportConfig => {
  if (!ecSiteCode) return defaultConfig;

  if (ecSiteCode === EC_SITE_CODE.SHOP_SERVE && opts?.apiAvailable) {
    return {
      ...ecImportConfigs[EC_SITE_CODE.SHOP_SERVE],
      dataImportOnly: true,
      layout: 'stockflow',
      label: 'item.map-create:dataImport.shopserveStockflowCsv.label',
      placeholder: 'item.map-create:form.csvFile.placeholder',
      showTemplateDownload: false,
      columnMapping: {
        ecItemNo: 'ecItemNo',
        ecItemSKUNo: 'ecItemSKUNo',
      },
      fileFormat: 'csv',
      acceptExtensions: '.csv',
    } as EcImportConfig;
  }

  if (ecSiteCode === EC_SITE_CODE.YAHOO && opts?.apiAvailable) {
    return {
      ...ecImportConfigs[EC_SITE_CODE.YAHOO],
      dataImportOnly: true,
      layout: 'stockflow',
      label: 'item.map-create:dataImport.yahooStockflowCsv.label',
      placeholder: 'item.map-create:form.csvFile.placeholder',
      showTemplateDownload: false,
      columnMapping: {
        ecItemNo: 'ecItemNo',
        ecItemSKUNo: 'ecItemSKUNo',
      },
      fileFormat: 'csv',
      acceptExtensions: '.csv',
    } as EcImportConfig;
  }

  if (ecSiteCode === EC_SITE_CODE.QOO10 && opts?.apiAvailable) {
    return {
      ...ecImportConfigs[EC_SITE_CODE.QOO10],
      dataImportOnly: true,
      layout: 'stockflow',
      label: 'item.map-create:dataImport.qoo10StockflowCsv.label',
      placeholder: 'item.map-create:form.csvFile.placeholder',
      showTemplateDownload: false,
      columnMapping: {
        ecItemNo: 'ecItemNo',
        ecItemSKUNo: 'ecItemSKUNo',
      },
      fileFormat: 'csv',
      acceptExtensions: '.csv',
    } as EcImportConfig;
  }

  const mallFormatOnlyEcCodes: string[] = [EC_SITE_CODE.MAKE_SHOP, EC_SITE_CODE.MAKE_SHOP_V2];
  if (mallFormatOnlyEcCodes.includes(ecSiteCode) && opts?.apiAvailable) {
    const baseConfig = ecImportConfigs[ecSiteCode];
    if (baseConfig) {
      return {
        ...baseConfig,
        dataImportOnly: true,
        layout: 'stockflow',
        label: 'item.map-create:dataImport.mallFormatCsv.label',
        placeholder: 'item.map-create:form.csvFile.placeholder',
        showTemplateDownload: false,
        columnMapping: {
          ecItemNo: 'ecItemNo',
          ecItemSKUNo: 'ecItemSKUNo',
        },
        fileFormat: 'csv',
        acceptExtensions: '.csv',
      } as EcImportConfig;
    }
  }

  return ecImportConfigs[ecSiteCode] || defaultConfig;
};

export const isDataImportOnlyEc = (ecSiteCode?: string): boolean => {
  const config = getEcImportConfig(ecSiteCode);
  return config.dataImportOnly ?? false;
};

export const isApiImportOnlyEc = (ecSiteCode?: string): boolean => {
  const config = getEcImportConfig(ecSiteCode);
  return config.apiImportOnly ?? false;
};

export const parseExcelFile = async (
  file: File,
  custShopCode: string,
  config: EcImportConfig,
): Promise<CreateItemMapFormType[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

        const results: CreateItemMapFormType[] = jsonData.map((row) => ({
          custShopCode,
          itemNo: '',
          ecItemNo: String(row[config.columnMapping.ecItemNo] || ''),
          syncStockFlag: true,
          isTarget: true,
          ecItemSKUNo: String(row[config.columnMapping.ecItemSKUNo] || ''),
          itemName: '',
          isMasterExist: true,
        }));

        resolve(results);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read the file'));
    reader.readAsBinaryString(file);
  });
};
