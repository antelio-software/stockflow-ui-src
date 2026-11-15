import {
  Badge,
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  FileInput,
  FileTextIcon,
  Label,
  NavigatePreviousIcon,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useState } from 'react';
import { ValidationError } from 'yup';
import { getCsvFormatOptions } from '../../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import type { ImportStatus } from '../../../../../shared/constants/ui';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { decodeCsvFile, parseCsvRows } from '../../../../../shared/utils/csvUtil';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import { blacklistBulkRowSchema } from '../../form';
import { useImportBlacklistsCsvMutation } from '../../hooks';
import { BlacklistsTabsList } from '../BlacklistsTabsList';

const TEMPLATE_PATH = '/templates/blacklists-bulk-template.csv';
const TEMPLATE_FILE_NAME = 'Blacklist Bulk Registration Template.csv';

const ResultHeader: React.FC = () => (
  <div className="grid grid-cols-1 gap-1 rounded-t-lg text-sm md:grid-cols-12">
    <div className="col-span-1 whitespace-nowrap text-sm text-gray-700 ml-1">
      {t('setting.blacklists:bulkForm.result.header.rowNumber')}
    </div>
    <div className="col-span-1 text-sm text-gray-700 md:col-span-11 md:pl-3">
      {t('setting.blacklists:bulkForm.result.header.message')}
    </div>
  </div>
);

const BlacklistsBulkSection: React.FC = () => {
  const navigate = useNavigate();
  const [selectedEncoding, setSelectedEncoding] = useState<string>('auto');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const [isUploaded, setIsUploaded] = useState<boolean>(false);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [successCount, setSuccessCount] = useState<number>(0);
  const [errorDetails, setErrorDetails] = useState<
    Array<{
      rowNumber: number;
      message: string;
    }>
  >([]);
  const { mutateAsync: importCsv, isPending } = useImportBlacklistsCsvMutation();
  const csvEncodingOptions = getCsvFormatOptions(t);

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS].path });
      return;
    }
    if (value === 'new') {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS_CREATE].path });
    }
  };

  const handleBackToList = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS].path });
  };

  const validateCsvFile = async (file: File) => {
    const content = await decodeCsvFile(file, selectedEncoding);
    const rows = parseCsvRows(content, { delimiter: ',' });
    if (rows.length <= 1) return { errors: [], cellCount: 0 };

    const schema = blacklistBulkRowSchema(t);
    const errors: Array<{ rowNumber: number; message: string }> = [];
    let cellCount = 0;
    const dataRows = rows.slice(1);
    const rowsWithValues = dataRows
      .map((row, index) => ({ row, index }))
      .filter(({ row }) => row.some((value) => value.trim().length > 0));
    const hasSecondOrLaterValue = rowsWithValues.length > 0;

    for (const { row, index } of rowsWithValues) {
      const name = (row[0] ?? '').trim();
      const address = (row[1] ?? '').trim();
      const phone = (row[2] ?? '').trim();
      const email = (row[3] ?? '').trim();
      const values = [name, address, phone, email];
      cellCount += values.filter((value) => value.trim().length > 0).length;
      try {
        await schema.validate(
          {
            name,
            address,
            phone,
            email,
          },
          { abortEarly: false },
        );
      } catch (error) {
        if (error instanceof ValidationError) {
          const message = error.errors.length > 0 ? error.errors.join(' / ') : error.message;
          errors.push({ rowNumber: index + 2, message });
        } else {
          errors.push({
            rowNumber: index + 2,
            message: t('setting.blacklists:bulkForm.result.error.fallbackMessage'),
          });
        }
      }
    }

    if (!hasSecondOrLaterValue && errors.length === 0) {
      errors.push({
        rowNumber: 2,
        message: t('setting.blacklists:bulkForm.validation.secondRowRequired'),
      });
    }

    return { errors, cellCount };
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error(t('setting.blacklists:bulkForm.toast.fileRequired'));
      return;
    }
    try {
      const { errors: validationErrors, cellCount } = await validateCsvFile(selectedFile);
      if (validationErrors.length > 0) {
        setStatus('error');
        setErrorDetails(validationErrors);
        setSuccessCount(0);
        setIsUploaded(true);
        toast.error(t('setting.blacklists:bulkForm.toast.uploadFailed'));
        return;
      }
      const response = await importCsv({
        characterEncoding: selectedEncoding,
        csvFile: selectedFile,
      });
      const normalizedCreateCount = Number(response.data?.createCount);
      const effectiveCreateCount = Number.isFinite(normalizedCreateCount)
        ? Math.max(normalizedCreateCount, cellCount)
        : cellCount;
      const normalizedErrors =
        response.data?.errors?.map((error, index) => {
          const rowNumber =
            typeof error.rowNo === 'number' && Number.isFinite(error.rowNo)
              ? Math.trunc(error.rowNo)
              : null;
          return {
            rowNumber: rowNumber && rowNumber > 0 ? rowNumber : index + 1,
            message:
              error.error?.message || t('setting.blacklists:bulkForm.result.error.fallbackMessage'),
          };
        }) ?? [];

      setSuccessCount(effectiveCreateCount);

      if (response.status === 400 || normalizedErrors.length > 0) {
        setStatus('error');
        setErrorDetails(normalizedErrors);
        toast.error(t('setting.blacklists:bulkForm.toast.uploadFailed'));
      } else {
        setStatus('success');
        setErrorDetails([]);
        toast.success(t('setting.blacklists:bulkForm.toast.uploadSuccess'));
      }
      setIsUploaded(true);
    } catch (error) {
      toast.error(getErrorMessage(error, t('setting.blacklists:bulkForm.toast.uploadFailed')));
      setStatus('idle');
      setErrorDetails([]);
      setSuccessCount(0);
      setIsUploaded(false);
    } finally {
      setSelectedFile(null);
      setFileInputKey((prev) => prev + 1);
    }
  };

  const handleTemplateDownload = () => {
    const link = document.createElement('a');
    link.href = TEMPLATE_PATH;
    link.download = TEMPLATE_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <FeatureCard className="max-md:mx-0 max-md:mb-24">
      <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
        <Tabs value="bulk" onValueChange={handleChangeTab}>
          <BlacklistsTabsList active="bulk" />

          <TabsContent value="bulk" className="mt-6 max-md:mt-4">
            <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
              <div className="grid gap-4 max-md:gap-3 md:grid-cols-[20%_1fr_auto]">
                <div>
                  <Label htmlFor="blacklists-import-charset" className="text-base h-7">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t('setting.blacklists:bulkForm.file.charset')}
                      <HintTooltipAuto
                        i18nKey="setting.blacklists:bulkForm.file.charset"
                        fallbackHintKey="import.characterEncoding"
                      />
                    </span>
                  </Label>
                  <Select value={selectedEncoding} onValueChange={setSelectedEncoding}>
                    <SelectTrigger id="blacklists-import-charset" className="rounded-sm bg-white">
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

                <div>
                  <Label htmlFor="blacklists-csv-file" className="text-base h-7">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t('setting.blacklists:bulkForm.file.label')}
                      <HintTooltipAuto
                        i18nKey="setting.blacklists:bulkForm.file.label"
                        fallbackHintKey="import.csvFile"
                      />
                    </span>
                  </Label>
                  <FileInput
                    key={fileInputKey}
                    id="blacklists-csv-file"
                    className="rounded border-gray-400 bg-white"
                    placeholder={t('setting.blacklists:bulkForm.file.placeholder')}
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      setSelectedFile(file);
                      setStatus('idle');
                      setIsUploaded(false);
                      setErrorDetails([]);
                      setSuccessCount(0);
                    }}
                    accept=".csv"
                    buttonText={t('setting.blacklists:bulkForm.file.button')}
                  />
                </div>
                <div
                  className={`mt-8 flex max-md:mt-0 max-md:items-stretch ${selectedFile ? 'items-center' : 'items-end'}`}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-gray-500 max-md:w-full"
                    onClick={handleTemplateDownload}
                  >
                    <FileTextIcon className="mr-2 text-gray-500" />
                    {t('setting.blacklists:bulkForm.template')}
                  </Button>
                </div>
              </div>
              <Separator className="mt-4" />
              <div className="mt-3 flex justify-center">
                <Button
                  type="button"
                  size="sm"
                  className="min-w-24 max-md:w-full max-md:min-w-0"
                  onClick={handleUpload}
                  disabled={!selectedFile || isPending}
                >
                  {t('setting.blacklists:bulkForm.submitButton')}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {isUploaded && status !== 'idle' && (
        <div className="px-6 max-md:px-4 pb-8 max-md:pb-6">
          <h3 className="font-semibold max-md:text-base">
            {t('setting.blacklists:bulkForm.result.title')}
            <Badge
              variant="default"
              className={`ml-2 px-1 py-1.5 text-sm border-none rounded-full w-4 h-4 ${
                status === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
              }`}
            >
              {status === 'success' ? successCount : errorDetails.length}
            </Badge>
          </h3>
          {status === 'error' && (
            <div className="mt-1 text-sm text-gray-500">
              {t('setting.blacklists:bulkForm.result.error.description')}
            </div>
          )}

          <div className="mt-6 max-md:mt-4 rounded-xl bg-gray-50 p-4">
            {status === 'success' && (
              <div className="flex flex-col gap-4">
                <ResultHeader />
                <div className="flex flex-col items-center justify-center rounded-md bg-white pb-6 pt-5 text-center">
                  <div className="flex h-17 items-center justify-center rounded-full">
                    <CheckCircleFilledIcon className="h-10 w-10 text-emerald-500" />
                  </div>
                  <p className="text-sm font-semibold text-gray-800">
                    {t('setting.blacklists:bulkForm.result.success.description', {
                      count: successCount,
                    })}
                  </p>
                  <Button
                    className="mt-5 h-8 px-3 text-sm text-gray-500 max-md:w-full"
                    variant="outline"
                    type="button"
                    onClick={handleBackToList}
                  >
                    {t('setting.blacklists:bulkForm.result.success.button')}
                  </Button>
                </div>
              </div>
            )}

            {status === 'error' && errorDetails.length > 0 && (
              <div className="flex flex-col gap-4">
                <ResultHeader />
                <div>
                  {errorDetails.map((error, index) => (
                    <div
                      key={`${error.rowNumber ?? 'unknown'}-${index}`}
                      className="mb-2 grid grid-cols-1 gap-1 rounded-lg border-2 border-red-200 bg-red-50 p-3 md:grid-cols-12 md:gap-0"
                    >
                      <div className="col-span-1 ml-1 whitespace-nowrap text-sm font-semibold text-red-800">
                        {t('setting.blacklists:bulkForm.result.error.rowLabel', {
                          rowNumber: error.rowNumber ?? '-',
                        })}
                      </div>
                      <div className="col-span-1 flex text-sm font-semibold text-red-800 md:col-span-11 md:pl-1">
                        {error.message}
                        <div className="flex flex-1 justify-end">
                          <CancelCircleFilledIcon
                            className="h-5 w-5 bg-red-50 text-red-300"
                            aria-hidden
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <FeatureCardFooter className="mt-0 justify-start gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
        <Button
          variant="outline"
          type="button"
          onClick={handleBackToList}
          className="max-md:w-full"
        >
          <NavigatePreviousIcon />
          {t('setting.blacklists:tabs.list')}
        </Button>
      </FeatureCardFooter>
    </FeatureCard>
  );
};

export default BlacklistsBulkSection;
