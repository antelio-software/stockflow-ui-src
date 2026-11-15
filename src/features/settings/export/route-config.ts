import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import SettingsExport from '../routes/export';
import SettingsExportCreate from '../routes/exportCreate';
import SettingsExportEdit from '../routes/exportEdit';

export const exportRoutesConfig = {
  settingsExport: {
    path: PageDef[PageEnum.SETTINGS_EXPORT].path,
    component: SettingsExport,
  },
  settingsExportCreate: {
    path: PageDef[PageEnum.SETTINGS_EXPORT_CREATE].path,
    component: SettingsExportCreate,
  },
  settingsExportEdit: {
    path: PageDef[PageEnum.SETTINGS_EXPORT_EDIT].path,
    component: SettingsExportEdit,
    parseParams: (params: Record<string, unknown>) => {
      const exportFormatID = params.exportFormatID;
      if (typeof exportFormatID !== 'string') {
        throw new Error('exportFormatID is required');
      }
      const normalizedExportFormatID = exportFormatID.trim();
      if (normalizedExportFormatID.length === 0) {
        throw new Error('exportFormatID must not be empty');
      }
      return { exportFormatID: normalizedExportFormatID };
    },
    stringifyParams: ({ exportFormatID }: { exportFormatID: string }) => ({ exportFormatID }),
  },
};
