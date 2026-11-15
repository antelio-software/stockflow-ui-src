import { getExportFormatColumns } from '../constants/exportFormatColumns';
import type { ExportFormatType, InternalExportSettingDetailDto } from '../dtos/dto';
import type { InternalUpdateExportSettingRequestDto } from '../dtos/dto';
import type { ExportCreateFormType } from '../form';

interface ExportSettingDetailFormatInput {
  layoutOrder?: number | null;
  csvColumnName?: string | null;
  dbColumnName?: string | null;
  fixedValue?: string | null;
}

type ExportSettingDetailFormInput = Omit<Partial<InternalExportSettingDetailDto>, 'formatSet'> & {
  formatSet?: ExportSettingDetailFormatInput[] | null;
};

const normalizeString = (value: unknown): string => (typeof value === 'string' ? value : '');

const toFormatRecord = (
  format: ExportSettingDetailFormatInput | null | undefined,
): Record<string, unknown> => {
  if (!format || typeof format !== 'object') {
    return {};
  }

  return format as Record<string, unknown>;
};

const normalizeNumeric = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmedValue = value.trim();
    if (trimmedValue === '') {
      return null;
    }
    const parsedValue = Number(trimmedValue);
    return Number.isFinite(parsedValue) ? parsedValue : null;
  }
  return null;
};

const normalizeLayoutOrder = (
  format: ExportSettingDetailFormatInput | null | undefined,
): number | null => {
  const formatRecord = toFormatRecord(format);
  const candidates = [
    formatRecord.layoutOrder,
    formatRecord.layoutorder,
    formatRecord.layout_order,
    formatRecord.LayoutOrder,
  ];

  for (const candidate of candidates) {
    const normalizedCandidate = normalizeNumeric(candidate);
    if (normalizedCandidate !== null) {
      return normalizedCandidate;
    }
  }

  return null;
};

const normalizeCsvColumnName = (
  format: ExportSettingDetailFormatInput | null | undefined,
): string => {
  const formatRecord = toFormatRecord(format);
  const candidates = [
    formatRecord.csvColumnName,
    formatRecord.csvcolumnname,
    formatRecord.csv_column_name,
    formatRecord.CsvColumnName,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      return candidate;
    }
  }

  return '';
};

const normalizeDbColumnName = (
  format: ExportSettingDetailFormatInput | null | undefined,
): string => {
  const formatRecord = toFormatRecord(format);
  const candidates = [
    formatRecord.dbColumnName,
    formatRecord.dbcolumnname,
    formatRecord.db_column_name,
    formatRecord.DbColumnName,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      return candidate;
    }
  }

  return '';
};

const normalizeFixedValue = (format: ExportSettingDetailFormatInput | null | undefined): string => {
  if (!format || typeof format !== 'object') {
    return '';
  }

  const formatRecord = toFormatRecord(format);
  const candidates = [
    formatRecord.fixedValue,
    formatRecord.fixedvalue,
    formatRecord.fixed_value,
    formatRecord.FixedValue,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string') {
      return candidate;
    }
  }

  return '';
};

const normalizeExportFormatType = (value: unknown): ExportFormatType => {
  const normalized = normalizeString(value).trim().toLowerCase();
  switch (normalized) {
    case 'order':
      return 'Order';
    case 'itempo':
    case 'item_po':
    case 'item po':
      return 'ItemPO';
    case 'inventory':
      return 'Inventory';
    case 'inventoryhistory':
    case 'inventory_history':
    case 'inventory history':
      return 'InventoryHistory';
    case 'deliveryinstruction':
    case 'delivery_instruction':
    case 'delivery instruction':
      return 'DeliveryInstruction';
    default:
      return 'Order';
  }
};

const normalizeCharacterEncoding = (value: unknown): ExportCreateFormType['characterEncoding'] => {
  const normalized = normalizeString(value).trim().toLowerCase();
  switch (normalized) {
    case 'utf8':
    case 'utf_8':
    case 'utf-8':
      return 'utf-8';
    case 'utf16':
    case 'utf_16':
    case 'utf-16':
      return 'utf-16';
    default:
      return 'utf-8';
  }
};

const normalizeCsvSeparateType = (value: unknown): ExportCreateFormType['csvSeparateType'] => {
  const normalized = normalizeString(value).trim().toLowerCase();
  switch (normalized) {
    case 't':
    case 'tab':
    case '\\t':
      return 't';
    case 'c':
    case 'comma':
    case ',':
      return 'c';
    default:
      return 'c';
  }
};

const normalizeFormatSet = (
  formatSet: ExportSettingDetailFormInput['formatSet'],
  exportFormatType: ExportFormatType,
): ExportCreateFormType['formatSet'] => {
  const fallbackColumns = getExportFormatColumns(exportFormatType);
  const hasFormatSetFromApi = Array.isArray(formatSet) && formatSet.length > 0;
  if (!hasFormatSetFromApi) {
    return fallbackColumns.map((column) => ({
      csvColumnName: column.RealName,
      dbColumnName: column.SystemName,
      fixedValue: '',
    }));
  }

  return [...formatSet]
    .map((format, index) => ({
      format,
      index,
      layoutOrder: normalizeLayoutOrder(format),
    }))
    .sort((left, right) => {
      const leftOrder = left.layoutOrder ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = right.layoutOrder ?? Number.MAX_SAFE_INTEGER;
      if (leftOrder !== rightOrder) {
        return leftOrder - rightOrder;
      }
      return left.index - right.index;
    })
    .map(({ format }) => {
      const dbColumnName = normalizeDbColumnName(format).trim();
      const csvColumnName = normalizeCsvColumnName(format);
      const fixedValue = dbColumnName === 'FixedValue' ? normalizeFixedValue(format) : '';

      return {
        csvColumnName,
        dbColumnName,
        fixedValue,
      };
    })
    .filter(
      (item) =>
        item.csvColumnName.trim() !== '' ||
        item.dbColumnName.trim() !== '' ||
        item.fixedValue.trim() !== '',
    );
};

export const normalizeExportSettingDetailToForm = (
  data: ExportSettingDetailFormInput,
): ExportCreateFormType => {
  const exportFormatType = normalizeExportFormatType(data.exportFormatType);

  return {
    exportFormatType,
    exportFormatName: normalizeString(data.exportFormatName),
    systemMemo: normalizeString(data.systemMemo),
    characterEncoding: normalizeCharacterEncoding(data.characterEncoding),
    csvSeparateType: normalizeCsvSeparateType(data.csvSeparateType),
    formatSet: normalizeFormatSet(data.formatSet, exportFormatType),
  };
};

export const buildExportUpdatePayloadFromForm = (
  formData: ExportCreateFormType,
): InternalUpdateExportSettingRequestDto | null => {
  const exportFormatType = formData.exportFormatType;
  if (!exportFormatType) {
    return null;
  }

  const trimmedExportFormatName = formData.exportFormatName.trim();
  if (!trimmedExportFormatName) {
    return null;
  }

  const trimmedFormatSet = formData.formatSet.map((format, index) => ({
    layoutOrder: index,
    csvColumnName: format.csvColumnName.trim(),
    dbColumnName: format.dbColumnName,
    fixedValue: format.dbColumnName === 'FixedValue' ? format.fixedValue?.trim() || null : null,
  }));

  const hasEmptyCsvColumnName = trimmedFormatSet.some((item) => item.csvColumnName === '');
  if (hasEmptyCsvColumnName) {
    return null;
  }

  return {
    exportFormatType,
    exportFormatName: trimmedExportFormatName,
    systemMemo: formData.systemMemo?.trim() || null,
    characterEncoding: formData.characterEncoding,
    csvSeparateType: formData.csvSeparateType,
    formatSet: trimmedFormatSet,
  };
};

const toComparableForm = (formData: ExportCreateFormType) => ({
  exportFormatType: formData.exportFormatType,
  exportFormatName: formData.exportFormatName.trim(),
  systemMemo: formData.systemMemo?.trim() || '',
  characterEncoding: formData.characterEncoding,
  csvSeparateType: formData.csvSeparateType,
  formatSet: formData.formatSet.map((format) => {
    const dbColumnName = format.dbColumnName.trim();
    return {
      csvColumnName: format.csvColumnName.trim(),
      dbColumnName,
      fixedValue: dbColumnName === 'FixedValue' ? format.fixedValue?.trim() || '' : '',
    };
  }),
});

export const isExportSettingDetailSyncedWithPayload = (
  detail: ExportSettingDetailFormInput,
  payload: InternalUpdateExportSettingRequestDto,
): boolean => {
  const normalizedDetail = normalizeExportSettingDetailToForm(detail);
  const normalizedPayload = normalizeExportSettingDetailToForm(
    payload as ExportSettingDetailFormInput,
  );

  return (
    JSON.stringify(toComparableForm(normalizedDetail)) ===
    JSON.stringify(toComparableForm(normalizedPayload))
  );
};
