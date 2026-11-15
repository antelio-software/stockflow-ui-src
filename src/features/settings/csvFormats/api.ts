import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type { InternalGetECOrderCSVImportFormatsResponseDto } from './dto';

/** Raw item from API; backend may return PascalCase */
type CsvFormatRawItem = Record<string, unknown>;

function normalizeCsvFormat(item: CsvFormatRawItem): InternalGetECOrderCSVImportFormatsResponseDto {
  const id = (item.ImportFormatID ?? item.importFormatID) as string | undefined;
  const name = (item.ImportFormatname ?? item.importFormatname) as string | undefined;
  const fileSeparated = item.FileSeparatedFlag ?? item.fileSeparatedFlag ?? false;
  return {
    importFormatID: id ?? '',
    importFormatname: name ?? '',
    fileSeparatedFlag: Boolean(fileSeparated),
  };
}

export const csvFormatApi = {
  getCsvFormats: withErrorHandling(
    async (): Promise<InternalGetECOrderCSVImportFormatsResponseDto[]> => {
      const url = `${ApiDef.internal.settings.csvFormats.list()}`;

      const response = await AxiosUtil.get<CsvFormatRawItem[]>(url);
      const list = Array.isArray(response.data) ? response.data : [];
      return list.map(normalizeCsvFormat);
    },
    'Failed to fetch CSV import formats',
  ),
};
