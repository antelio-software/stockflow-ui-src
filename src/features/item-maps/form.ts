import type { TFunction } from 'i18next';
import * as yup from 'yup';

export interface SearchItemMapConditionFormType {
  custShopCode?: string;
  itemNo?: string;
  ecItemNo?: string;
  gtinCode?: string;
  limit?: number;
  offset?: number;
}

// CreateForm types and schema
export interface CreateItemMapFormType {
  ecItemNo: string;
  itemNo: string;
  syncStockFlag: boolean;
  ecItemSKUNo?: string;
  itemName?: string;
  isTarget?: boolean;
  isMasterExist?: boolean;
  isItemMapExist?: boolean;
}

export const createItemMapSchema = (t: TFunction) => {
  return yup.object({
    ecItemNo: yup
      .string()
      .required(t('item.map-create:form.ecItemNo.validation.required'))
      .max(100, t('item.map-create:form.ecItemNo.validation.maxLength'))
      .matches(/^[a-zA-Z0-9-]*$/, t('item.map-create:form.ecItemNo.validation.alphanumeric')),
    itemNo: yup
      .string()
      .required(t('item.map-create:form.itemNo.validation.required'))
      .max(100, t('item.map-create:form.itemNo.validation.maxLength'))
      .matches(/^[a-zA-Z0-9-]*$/, t('item.map-create:form.itemNo.validation.alphanumeric')),
    syncStockFlag: yup.boolean().required(),
  });
};

// DataImportForm types and schema
export interface DataImportItemMapFormType {
  csvFile: File | File[] | null;
  optionCsvFile?: File | null; // For Qoo10: InventoryManagement_gridInventory.csv
}

export interface FileFormatConfig {
  extensions: string[];
  mimeTypes: string[];
}

const defaultFileFormatConfig: FileFormatConfig = {
  extensions: ['csv'],
  mimeTypes: ['text/csv', 'application/csv', 'application/vnd.ms-excel'],
};

export const excelFileFormatConfig: FileFormatConfig = {
  extensions: ['xlsx', 'xls'],
  mimeTypes: [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ],
};

export const dataImportItemMapSchema = (
  t: TFunction,
  fileFormat?: FileFormatConfig,
  requireOptionCsvFile?: boolean,
) => {
  const config = fileFormat || defaultFileFormatConfig;

  const csvFileValidation = yup
    .mixed<File | File[]>()
    .required(t('item.map-create:form.csvFile.validation.required'))
    .test('fileSize', t('item.map-create:form.csvFile.validation.maxSize'), (value) => {
      if (!value) return false;
      if (Array.isArray(value)) {
        // Multiple files: check each file size
        return value.every((file) => file instanceof File && file.size <= 10 * 1024 * 1024);
      }
      return value instanceof File && value.size <= 10 * 1024 * 1024;
    })
    .test('fileExtension', t('item.map-create:form.csvFile.validation.fileExtension'), (value) => {
      if (!value) return false;
      if (Array.isArray(value)) {
        // Multiple files: check each file extension
        return value.every((file) => {
          if (!(file instanceof File)) return false;
          const ext = file.name.split('.').pop()?.toLowerCase();
          return ext ? config.extensions.includes(ext) : false;
        });
      }
      if (!(value instanceof File)) return false;
      const ext = value.name.split('.').pop()?.toLowerCase();
      return ext ? config.extensions.includes(ext) : false;
    })
    .test('fileType', t('item.map-create:form.csvFile.validation.fileType'), (value) => {
      if (!value) return false;
      if (Array.isArray(value)) {
        // Multiple files: check each file type
        return value.every((file) => {
          if (!(file instanceof File)) return false;
          const ext = file.name.split('.').pop()?.toLowerCase();
          return (
            config.mimeTypes.includes(file.type) || (ext ? config.extensions.includes(ext) : false)
          );
        });
      }
      if (!(value instanceof File)) return false;
      const ext = value.name.split('.').pop()?.toLowerCase();
      return (
        config.mimeTypes.includes(value.type) || (ext ? config.extensions.includes(ext) : false)
      );
    });

  const baseOptionCsvFileValidation = yup
    .mixed<File>()
    .test('fileSize', t('item.map-create:form.csvFile.validation.maxSize'), (value) => {
      if (!value) return true; // Optional field, skip validation if empty
      return value instanceof File && value.size <= 10 * 1024 * 1024;
    })
    .test('fileExtension', t('item.map-create:form.csvFile.validation.fileExtension'), (value) => {
      if (!value) return true; // Optional field, skip validation if empty
      if (!(value instanceof File)) return false;
      const ext = value.name.split('.').pop()?.toLowerCase();
      return ext ? config.extensions.includes(ext) : false;
    })
    .test('fileType', t('item.map-create:form.csvFile.validation.fileType'), (value) => {
      if (!value) return true; // Optional field, skip validation if empty
      if (!(value instanceof File)) return false;
      const ext = value.name.split('.').pop()?.toLowerCase();
      return (
        config.mimeTypes.includes(value.type) || (ext ? config.extensions.includes(ext) : false)
      );
    });

  const optionCsvFileValidation = requireOptionCsvFile
    ? baseOptionCsvFileValidation.required(
        t('item.map-create:form.optionCsvFile.validation.required'),
      )
    : baseOptionCsvFileValidation.nullable().optional();

  return yup.object({
    csvFile: csvFileValidation,
    optionCsvFile: optionCsvFileValidation,
  });
};
