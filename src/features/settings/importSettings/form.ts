import type { TFunction } from 'i18next';
import * as yup from 'yup';
import systemColumnsData from '../../../middlewares/i18n/locales/en/setting/csvsetting-systemcolumns.json';

export const FIXED_VALUE_SENTINEL = '__FIXED_VALUE__';

interface SystemColumn {
  SystemName: string;
  Required?: boolean;
}

export interface ImportSettingFormatSetFormType {
  layoutOrder: number;
  dbColumnName: string;
  csvColumnIndex?: number | undefined;
  csvColumnName?: string | undefined;
  fixedValue?: string | undefined;
  joinPreviousFieldFlag?: boolean | null;
  joinText?: string | undefined;
}

export interface ImportSettingEditFormType {
  custShopCode: string;
  importFormatname: string;
  systemMemo?: string;
  csvSeparateType: 'c' | 't';
  headerColumnTextFlag: boolean;
  sameSKUImportFlag: boolean;
  formatSet: ImportSettingFormatSetFormType[];
}

export const defaultImportSettingEditFormValues: ImportSettingEditFormType = {
  custShopCode: '',
  importFormatname: '',
  systemMemo: '',
  csvSeparateType: 'c',
  headerColumnTextFlag: false,
  sameSKUImportFlag: false,
  formatSet: [],
};

export const importSettingEditSchema = (t: TFunction) =>
  yup.object({
    custShopCode: yup.string().required(t('setting.import:form.custShopCode.validation.required')),
    importFormatname: yup
      .string()
      .required(t('setting.import:form.importFormatname.validation.required'))
      .max(100, t('setting.import:form.importFormatname.validation.maxLength')),
    systemMemo: yup.string().nullable(),
    csvSeparateType: yup.string().oneOf(['c', 't']).required(),
    headerColumnTextFlag: yup.boolean().required(),
    sameSKUImportFlag: yup.boolean().required(),
    formatSet: yup
      .array()
      .of(
        yup
          .object({
            layoutOrder: yup.number().required(),
            dbColumnName: yup.string().required(),
            csvColumnIndex: yup.number().nullable(),
            csvColumnName: yup.string().nullable(),
            fixedValue: yup.string().nullable(),
            joinPreviousFieldFlag: yup.boolean().nullable(),
            joinText: yup.string().nullable(),
          })
          .test('required-system-column-mapping', function (value) {
            const requiredSystemColumns = new Set(
              (systemColumnsData as SystemColumn[])
                .filter((column) => column.Required)
                .map((column) => column.SystemName),
            );

            if (!value || !requiredSystemColumns.has(value.dbColumnName)) {
              return true;
            }

            if (value.csvColumnName === FIXED_VALUE_SENTINEL) {
              if (value.fixedValue) {
                return true;
              }
              return this.createError({
                path: `${this.path}.fixedValue`,
                message: t('setting.import:edit.itemSetting.csvItem.validation.fixedValueRequired'),
              });
            }

            if (value.csvColumnName) {
              return true;
            }

            return this.createError({
              path: `${this.path}.csvColumnName`,
              message: t('setting.import:edit.itemSetting.csvItem.validation.required'),
            });
          }),
      )
      .required(),
  });
