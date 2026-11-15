import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  FileInput,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useCallback, useState } from 'react';
import { FormProvider, type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import systemColumnsData from '../../../../../middlewares/i18n/locales/en/setting/csvsetting-systemcolumns.json';
import { getCsvFormatOptions } from '../../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import Loading from '../../../../../shared/layout/components/Loading';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { usePaymentMethods, useTransporterCodes } from '../../../../../shared/systemMasters/hooks';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import { isApiError } from '../../../../../utils/axiosUtil';
import { useAllShops } from '../../../shops/hooks';
import type {
  InternalCreateImportSettingRequestDto,
  InternalParseFileHeaderColumnDto,
} from '../../dto';
import type { ImportSettingEditFormType } from '../../form';
import { defaultImportSettingEditFormValues, importSettingEditSchema } from '../../form';
import { useCreateImportSetting, useParseFileHeader } from '../../hooks';
import FormatMainSettingSection from '../ImportSettingsEdit/FormatMainSettingSection';
import ItemSettingSection from '../ImportSettingsEdit/ItemSettingSection';

interface SystemColumn {
  SystemName: string;
  RealName: string;
  Required?: boolean;
  Standard?: boolean;
  TypeCode: number;
}

const ImportSettingsRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [isUploaded, setIsUploaded] = useState(false);
  const [selectedEncoding, setSelectedEncoding] = useState<string>('auto');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, _setFileInputKey] = useState<number>(0);
  const [parsedCsvColumns, setParsedCsvColumns] = useState<InternalParseFileHeaderColumnDto[]>([]);
  const [uploadSettings, setUploadSettings] = useState<{
    csvSeparateType: 'c' | 't';
    headerColumnTextFlag: boolean;
    sameSKUImportFlag: boolean;
  }>({
    csvSeparateType: 'c',
    headerColumnTextFlag: false,
    sameSKUImportFlag: false,
  });

  const { shops, isLoading: isLoadingShops } = useAllShops();
  const { paymentMethods = [] } = usePaymentMethods();
  const { transporterCodes = [] } = useTransporterCodes();
  const csvEncodingOptions = getCsvFormatOptions(t);

  const parseFileHeaderMutation = useParseFileHeader();
  const createImportSettingMutation = useCreateImportSetting();

  const methods = useForm<ImportSettingEditFormType>({
    resolver: yupResolver(
      importSettingEditSchema(t),
    ) as unknown as Resolver<ImportSettingEditFormType>,
    defaultValues: defaultImportSettingEditFormValues,
    mode: 'onSubmit',
  });

  const { control, handleSubmit, reset, setValue } = methods;

  const normalizeCharacterEncoding = useCallback((value: string) => {
    return value.toLowerCase();
  }, []);

  // Convert parsed CSV header to form data
  const convertParsedHeaderToForm = useCallback(
    (
      _csvColumns: Array<{ csvColumnIndex: number; csvColumnName: string }>,
    ): ImportSettingEditFormType => {
      const systemColumns = systemColumnsData as SystemColumn[];

      return {
        custShopCode: '',
        importFormatname: '',
        systemMemo: '',
        csvSeparateType: uploadSettings.csvSeparateType,
        headerColumnTextFlag: uploadSettings.headerColumnTextFlag,
        sameSKUImportFlag: uploadSettings.sameSKUImportFlag,
        // Render ALL system columns (fixed), with empty csvColumnName initially
        formatSet: systemColumns.map((col, idx) => ({
          layoutOrder: idx + 1,
          dbColumnName: col.SystemName,
          csvColumnName: undefined,
          fixedValue: undefined,
          joinPreviousFieldFlag: null,
          joinText: undefined,
        })),
      };
    },
    [uploadSettings],
  );

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error(t('setting.import:registration.upload.fileRequired'));
      return;
    }

    try {
      const response = await parseFileHeaderMutation.mutateAsync({
        characterEncoding: normalizeCharacterEncoding(selectedEncoding),
        importFile: selectedFile,
        csvSeparateType: uploadSettings.csvSeparateType,
      });

      // Extract CSV column names from response and sort by index
      const sortedColumns = [...response].sort((a, b) => a.csvColumnIndex - b.csvColumnIndex);
      setParsedCsvColumns(sortedColumns);

      // Convert to form data and reset form
      const formData = convertParsedHeaderToForm(response);

      reset(formData, {
        keepDefaultValues: false,
        keepValues: false,
        keepDirty: false,
        keepErrors: false,
        keepIsSubmitted: false,
        keepTouched: false,
        keepIsValid: false,
        keepSubmitCount: false,
      });

      // Use requestAnimationFrame to ensure DOM is ready for Select components
      requestAnimationFrame(() => {
        if (formData.csvSeparateType) {
          setValue('csvSeparateType', formData.csvSeparateType, {
            shouldValidate: false,
            shouldDirty: false,
            shouldTouch: false,
          });
        }
      });

      setIsUploaded(true);
      toast.success(t('setting.import:registration.upload.success'));
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.import:registration.upload.error')));
    }
  };

  const onSubmit: SubmitHandler<ImportSettingEditFormType> = async (formData) => {
    const requestBody: InternalCreateImportSettingRequestDto = {
      custShopCode: formData.custShopCode,
      importFormatname: formData.importFormatname,
      systemMemo: formData.systemMemo || null,
      csvSeparateType: formData.csvSeparateType,
      headerColumnTextFlag: formData.headerColumnTextFlag,
      sameSKUImportFlag: formData.sameSKUImportFlag,
      csvHeaderColumns: parsedCsvColumns,
      formatSet: formData.formatSet.map((format) => ({
        dbColumnName: format.dbColumnName,
        csvColumnIndex: format.csvColumnIndex,
        csvColumnName: format.csvColumnName || undefined,
        fixedValue: format.fixedValue || undefined,
        joinPreviousFieldFlag: format.joinPreviousFieldFlag ?? false,
        joinText: format.joinText || undefined,
      })),
    };

    createImportSettingMutation.mutate(requestBody, {
      onSuccess: () => {
        toast.success(t('setting.import:registration.create.success'));
        navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
      },
      onError: (error) => {
        if (isApiError(error) && error.errors && error.errors.length > 0) {
          const detailedMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(detailedMessage);
          return;
        }
        toast.error(t('setting.import:registration.create.error'));
      },
    });
  };

  const handleCancel = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
  };

  if (isLoadingShops) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col gap-6 max-md:gap-4">
      {/* Upload Panel - Always visible */}
      <div className="mt-3 max-md:mt-2 pb-4 bg-gray-50 border-gray-200 border px-4 max-md:px-3 rounded-lg">
        <div className="flex items-center gap-2 pt-6 max-md:pt-4 pb-4 max-md:pb-3">
          <h3 className="text-md font-semibold">
            <span className="inline-flex items-center gap-1">
              {t('setting.import:registration.upload.title')}
              <HintTooltipAuto i18nKey="setting.import:registration.upload.title" />
            </span>
          </h3>
        </div>

        <div className="grid gap-4">
          {/* First row: Character Code (25%), Delimiter (25%), File Input (1fr) */}
          <div className="grid grid-cols-1 gap-4 min-w-0 md:grid-cols-[25%_25%_1fr]">
            {/* Character Code */}
            <div>
              <Label htmlFor="character-encoding" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.import:registration.upload.characterEncoding.label')}
                  <HintTooltipAuto
                    i18nKey="setting.import:registration.upload.characterEncoding.label"
                    fallbackHintKey="parseFile.characterEncoding"
                  />
                </span>
              </Label>
              <Select value={selectedEncoding} onValueChange={setSelectedEncoding}>
                <SelectTrigger id="character-encoding" className="bg-white w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {csvEncodingOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Delimiter */}
            <div>
              <Label htmlFor="csv-separate-type" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.import:registration.upload.delimiter.label')}
                  <HintTooltipAuto
                    i18nKey="setting.import:registration.upload.delimiter.label"
                    fallbackHintKey="parseFile.csvSeparateType"
                  />
                </span>
              </Label>
              <Select
                value={uploadSettings.csvSeparateType}
                onValueChange={(value) =>
                  setUploadSettings((prev) => ({ ...prev, csvSeparateType: value as 'c' | 't' }))
                }
              >
                <SelectTrigger id="csv-separate-type" className="bg-white w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="c">{t('setting.import:table.delimiter.comma')}</SelectItem>
                  <SelectItem value="t">{t('setting.import:table.delimiter.tab')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* File Input */}
            <div className="min-w-0 w-full overflow-hidden">
              <Label htmlFor="csv-file" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.import:registration.upload.file.label')}
                  <HintTooltipAuto
                    i18nKey="setting.import:registration.upload.file.label"
                    fallbackHintKey="parseFile.importFile"
                  />
                </span>
              </Label>
              <div className="w-full max-w-full overflow-hidden">
                <FileInput
                  key={fileInputKey}
                  id="csv-file"
                  placeholder={t('setting.import:registration.upload.file.placeholder')}
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    setSelectedFile(file);
                    setIsUploaded(false);
                    setParsedCsvColumns([]);
                  }}
                  accept=".csv"
                  buttonText={t('setting.import:registration.upload.file.button')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Upload Button */}
        <div className="mt-6 max-md:mt-4 flex justify-end max-md:justify-stretch">
          <Button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || parseFileHeaderMutation.isPending}
            className="max-md:w-full"
          >
            {parseFileHeaderMutation.isPending
              ? t('setting.import:registration.upload.uploading')
              : t('setting.import:registration.upload.button')}
          </Button>
        </div>
      </div>

      {/* Form Sections - Only shown after successful upload */}
      {isUploaded && (
        <div className="mt-6 max-md:mt-4 max-md:mb-24">
          <form
            id="import-settings-registration-form"
            onSubmit={handleSubmit(onSubmit)}
            className="flex-1 flex flex-col space-y-8 max-md:space-y-6"
          >
            <FormatMainSettingSection control={control} shops={shops} />
            <FormProvider {...methods}>
              <ItemSettingSection
                control={control}
                csvColumns={parsedCsvColumns}
                paymentMethods={paymentMethods}
                transporterCodes={transporterCodes}
              />
            </FormProvider>
          </form>
          <div className="bg-white border-t border-gray-200 mt-6 max-md:mt-4 pt-4 max-md:pt-3 px-4 max-md:px-0">
            <div className="flex justify-between gap-3 max-md:flex-col-reverse">
              <Button
                variant="outline"
                type="button"
                onClick={handleCancel}
                className="max-md:w-full"
              >
                {t('setting.import:registration.form.cancel')}
              </Button>
              <Button
                type="submit"
                size="lg"
                form="import-settings-registration-form"
                disabled={createImportSettingMutation.isPending}
                className="max-md:w-full"
              >
                {createImportSettingMutation.isPending
                  ? t('common:saving')
                  : t('setting.import:registration.form.save')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportSettingsRegistration;
