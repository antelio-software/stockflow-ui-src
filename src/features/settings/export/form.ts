import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { EXPORT_FORMAT_TYPES, type ExportFormatType } from './dtos/dto';

export interface ExportFormatSetFormType {
  csvColumnName: string;
  dbColumnName: string;
  fixedValue?: string | null;
}

export interface ExportCreateFormType {
  exportFormatType: ExportFormatType | '';
  exportFormatName: string;
  systemMemo?: string | null;
  characterEncoding: 'utf-8' | 'utf-16';
  csvSeparateType: 'c' | 't';
  formatSet: ExportFormatSetFormType[];
}

export const exportCreateSchema = (t: TFunction) =>
  yup.object({
    exportFormatType: yup
      .string()
      .oneOf(EXPORT_FORMAT_TYPES, t('setting.export:create.form.type.validation.required'))
      .required(t('setting.export:create.form.type.validation.required')),
    exportFormatName: yup
      .string()
      .required(t('setting.export:create.form.formatName.validation.required'))
      .max(100, t('setting.export:create.form.formatName.validation.maxLength')),
    systemMemo: yup.string().nullable(),
    characterEncoding: yup
      .string()
      .oneOf(['utf-8', 'utf-16'])
      .required(t('setting.export:create.form.characterEncoding.validation.required')),
    csvSeparateType: yup
      .string()
      .oneOf(['c', 't'])
      .required(t('setting.export:create.form.delimiter.validation.required')),
    formatSet: yup
      .array()
      .of(
        yup.object({
          csvColumnName: yup
            .string()
            .required(t('setting.export:create.form.formatSet.csvColumnName.validation.required')),
          dbColumnName: yup
            .string()
            .required(t('setting.export:create.form.formatSet.dbColumnName.validation.required')),
          fixedValue: yup
            .string()
            .nullable()
            .when('dbColumnName', (dbColumnName, schema) => {
              const value = Array.isArray(dbColumnName) ? dbColumnName[0] : dbColumnName;
              return value === 'FixedValue'
                ? schema.required(
                    t('setting.export:create.form.formatSet.fixedValue.validation.required'),
                  )
                : schema.nullable();
            }),
        }),
      )
      .min(1, t('setting.export:create.form.formatSet.validation.min'))
      .required(),
  });
