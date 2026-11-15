import {
  Badge,
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  FileInput,
  FileTextIcon,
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
import { useState } from 'react';
import { getCsvFormatOptions } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import type { ImportStatus } from '../../../../shared/constants/ui';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { getErrorMessage } from '../../../../utils/axiosUtil';
import { useArrivalCsvImport } from '../../hooks';

const TEMPLATE_PATH = '/templates/arrival_import_template.csv';
const TEMPLATE_FILE_NAME = 'Arrival Bulk Registration Template.csv';

export const ArrivalImportCreate = () => {
  const navigate = useNavigate();
  const [selectedFormat, setSelectedFormat] = useState<string>('auto');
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
  const csvImportMutation = useArrivalCsvImport();
  const csvFormatOptions = getCsvFormatOptions(t);

  const normalizeCharacterEncoding = (value: string) => {
    return value.toLowerCase();
  };

  const handleTemplateDownload = () => {
    const link = document.createElement('a');
    link.href = TEMPLATE_PATH;
    link.download = TEMPLATE_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error(t('arrival.import-create:toast.fileRequired'));
      return;
    }

    try {
      const response = await csvImportMutation.mutateAsync({
        characterEncoding: normalizeCharacterEncoding(selectedFormat),
        csvFile: selectedFile,
      });
      const normalizedCreateCount = Number(response.createCount) || 0;
      const normalizedErrors =
        response.errors?.map((error, index) => {
          const lineNumber =
            typeof error.line === 'number' && Number.isFinite(error.line)
              ? Math.trunc(error.line)
              : null;
          return {
            rowNumber: lineNumber && lineNumber > 0 ? lineNumber : index + 1,
            message: error.error?.message || t('arrival.import-create:toast.uploadFailed'),
          };
        }) ?? [];

      setSuccessCount(normalizedCreateCount);

      if (normalizedErrors.length > 0) {
        setStatus('error');
        setErrorDetails(normalizedErrors);
        toast.error(t('arrival.import-create:toast.uploadFailed'));
      } else {
        setStatus('success');
        setErrorDetails([]);
        toast.success(t('arrival.import-create:toast.uploadSuccess'));
      }
      setSelectedFile(null);
      setFileInputKey((prev) => prev + 1);
      setIsUploaded(true);
    } catch (error) {
      console.error('CSV upload error:', error);
      toast.error(getErrorMessage(error, t('arrival.import-create:toast.uploadFailed')));
      setStatus('idle');
      setErrorDetails([]);
      setSuccessCount(0);
      setIsUploaded(false);
    }
  };

  const handleBackToList = () => {
    navigate({ to: PageDef[PageEnum.ARRIVALS_PLAN].path });
  };

  return (
    <FeatureCard className="max-sm:mx-0">
      <div className="p-6 max-sm:px-4 max-sm:py-6 flex-1 flex flex-col gap-6">
        <div className="mt-6 flex flex-col gap-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="grid gap-4 md:grid-cols-[20%_1fr_auto]">
              <div>
                <Label htmlFor="import-format" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('arrival.import-create:form.file.charset')}
                    <HintTooltipAuto i18nKey="arrival.import-create:form.file.charset" />
                  </span>
                </Label>
                <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                  <SelectTrigger id="import-format" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {csvFormatOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="csv-file" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('arrival.import-create:form.file.label')}
                    <HintTooltipAuto
                      i18nKey="arrival.import-create:form.file.label"
                      fallbackHintKey="arrivalImport.csvFile"
                    />
                  </span>
                </Label>
                <FileInput
                  key={fileInputKey}
                  id="csv-file"
                  placeholder={t('arrival.import-create:form.file.placeholder')}
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    setSelectedFile(file);
                    setIsUploaded(false);
                    setStatus('idle');
                    setErrorDetails([]);
                    setSuccessCount(0);
                  }}
                  accept=".csv"
                  buttonText={t('arrival.import-create:form.file.button')}
                />
                {selectedFile && (
                  <p className="mt-2 text-sm text-gray-600">
                    {t('arrival.import-create:form.file.selected', {
                      fileName: selectedFile.name,
                    })}
                  </p>
                )}
              </div>
              <div className={`flex ${selectedFile ? 'items-center' : 'items-end'}`}>
                <Button type="button" variant="outline" size="lg" onClick={handleTemplateDownload}>
                  <FileTextIcon className="mr-2" />
                  {t('arrival.import-create:form.template')}
                </Button>
              </div>
            </div>
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                onClick={handleUpload}
                disabled={!selectedFile || csvImportMutation.isPending}
              >
                {csvImportMutation.isPending
                  ? t('arrival.import-create:form.uploading')
                  : t('arrival.import-create:form.submitButton')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {isUploaded && status !== 'idle' && (
        <div className="px-6 pb-8 max-sm:px-4">
          <h3 className="font-semibold">
            {t('arrival.import-create:result.title')}
            <Badge
              variant="default"
              className={`ml-2 px-3 py-1.5 text-sm border-none rounded-full ${
                status === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
              }`}
            >
              {status === 'success' ? successCount : errorDetails.length}
            </Badge>
          </h3>

          {status === 'error' && (
            <div className="mt-1 text-sm text-gray-500">
              {t('arrival.import-create:result.error.description')}
            </div>
          )}

          <div className="mt-2 rounded-xl bg-gray-50 p-6">
            {status === 'success' && (
              <div className="mt-6 flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center">
                <CheckCircleFilledIcon className="h-14 w-14 text-emerald-500" />
                <p className="mt-4">
                  {t('arrival.import-create:result.success.description', { count: successCount })}
                </p>
                <Button className="mt-6" variant="outline" type="button" onClick={handleBackToList}>
                  {t('arrival.import-create:result.success.button')}
                </Button>
              </div>
            )}

            {status === 'error' && errorDetails.length > 0 && (
              <div className="rounded-t-lg px-2 text-sm">
                <div className="grid max-md:grid-cols-[auto_minmax(0,1fr)] max-md:items-baseline max-md:gap-x-3 md:grid-cols-12 md:gap-4">
                  <div className="whitespace-nowrap font-medium text-gray-700 md:col-span-1">
                    {t('arrival.import-create:result.error.header.rowNumber')}
                  </div>
                  <div className="min-w-0 font-medium text-gray-700 md:col-span-11">
                    {t('arrival.import-create:result.error.header.message')}
                  </div>
                </div>
                <div className="mt-2 md:mt-3">
                  {errorDetails.map((error, index) => (
                    <div
                      key={`${error.rowNumber ?? 'unknown'}-${index}`}
                      className="mb-2 grid max-md:grid-cols-[auto_minmax(0,1fr)] max-md:items-start max-md:gap-x-2 max-md:gap-y-1 rounded-lg border border-red-200 bg-red-50 p-3 md:grid-cols-12 md:gap-0"
                    >
                      <div className="whitespace-nowrap text-sm font-semibold text-red-800 md:col-span-1">
                        {t('arrival.import-create:result.error.rowLabel', {
                          rowNumber: error.rowNumber ?? '-',
                        })}
                      </div>
                      <div className="flex min-w-0 text-sm font-semibold text-red-800 md:col-span-11">
                        <span className="min-w-0 flex-1 break-words">{error.message}</span>
                        <div className="ml-2 flex shrink-0 self-start">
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
      <FeatureCardFooter>
        <Button variant="outline" type="button" onClick={handleBackToList}>
          {t('arrival.import-create:footer.cancelButton')}
        </Button>
      </FeatureCardFooter>
    </FeatureCard>
  );
};
