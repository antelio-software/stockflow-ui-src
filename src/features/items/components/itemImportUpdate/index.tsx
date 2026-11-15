import {
  Badge,
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  DownloadIcon,
  FileInput,
  InlineNotification,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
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
import { useItemCsvExportForUpsert, useItemCsvImportUpsert } from '../../hooks';

export const ItemImportUpdate = () => {
  const navigate = useNavigate();
  const [selectedFormat, setSelectedFormat] = useState<string>('auto');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const [isUploaded, setIsUploaded] = useState<boolean>(false);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [successCount, setSuccessCount] = useState<number>(0);
  const [errorDetails, setErrorDetails] = useState<
    Array<{
      rowNumber: number | null;
      message: string;
    }>
  >([]);
  const csvImportUpsertMutation = useItemCsvImportUpsert();
  const { exportItemsForUpsert, isExportingForUpsert } = useItemCsvExportForUpsert();
  const csvFormatOptions = getCsvFormatOptions(t);

  const normalizeCharacterEncoding = (value: string) => {
    return value.toLowerCase();
  };

  const handleChangeTab = (value: string) => {
    if (value === 'create') {
      navigate({ to: PageDef[PageEnum.ITEM_IMPORT_CREATE].path });
    }
  };

  const handleItemsCsvDownload = async () => {
    toast.info(t('item.import-update:toast.allItemsDownloading'));
    try {
      await exportItemsForUpsert();
      toast.success(t('item.import-update:toast.allItemsDownloaded'));
    } catch (error) {
      console.error('Items CSV download error:', error);
      toast.error(getErrorMessage(error, t('item.import-update:toast.downloadFailed')));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error(t('item.import-update:toast.fileRequired'));
      return;
    }

    try {
      const response = await csvImportUpsertMutation.mutateAsync({
        characterEncoding: normalizeCharacterEncoding(selectedFormat),
        csvFile: selectedFile,
      });
      const responseBody = response as {
        updateCount?: number;
        errors?: Array<{
          line?: number;
          error?: { message?: string };
        }>;
        message?: string;
        error?: { message?: string };
      };
      const normalizedUpdateCount = Number(responseBody.updateCount) || 0;
      const normalizedErrors =
        responseBody.errors?.map((error, index) => {
          const lineNumber =
            typeof error.line === 'number' && Number.isFinite(error.line)
              ? Math.trunc(error.line)
              : null;
          return {
            rowNumber: lineNumber && lineNumber > 0 ? lineNumber : index + 1,
            message: error.error?.message || t('item.import-update:toast.uploadFailed'),
          };
        }) ?? [];
      const responseMessage = responseBody.message || responseBody.error?.message;
      const fallbackErrorMessage = responseMessage || t('item.import-update:toast.uploadFailed');

      setSuccessCount(normalizedUpdateCount);

      if (normalizedErrors.length > 0 || responseMessage) {
        setStatus('error');
        setErrorDetails(
          normalizedErrors.length > 0
            ? normalizedErrors
            : [{ rowNumber: null, message: fallbackErrorMessage }],
        );
        toast.error(fallbackErrorMessage);
      } else {
        setStatus('success');
        setErrorDetails([]);
        toast.success(t('item.import-update:toast.uploadSuccess'));
      }
      setIsUploaded(true);
    } catch (error) {
      console.error('CSV upload error:', error);
      toast.error(getErrorMessage(error, t('item.import-update:toast.uploadFailed')));
      setStatus('idle');
      setErrorDetails([]);
      setSuccessCount(0);
      setIsUploaded(false);
    } finally {
      setSelectedFile(null);
      setFileInputKey((prev) => prev + 1);
    }
  };

  const handleBackToList = () => {
    navigate({ to: PageDef[PageEnum.ITEMS].path });
  };

  return (
    <FeatureCard className="max-md:mx-0 max-md:mb-24">
      <div className="p-6 max-md:p-4 flex-1 flex flex-col gap-6">
        <Tabs value="update" onValueChange={handleChangeTab}>
          <TabsList className="max-md:flex-wrap max-md:w-full">
            <TabsTrigger value="create">{t('item.import-update:tabs.create')}</TabsTrigger>
            <TabsTrigger value="update">{t('item.import-update:tabs.update')}</TabsTrigger>
          </TabsList>
          <TabsContent value="update">
            <div className="mt-6 max-md:mt-4 flex flex-col gap-4">
              <InlineNotification
                variant="info"
                title={t('item.import-update:announcement.title')}
                message={t('item.import-update:announcement.description')}
                className="mt-2"
              />
              <InlineNotification
                variant="warning"
                title={t('item.import-update:caution.title')}
                message={t('item.import-update:caution.description')}
                className="mt-2"
              />
              <div className="rounded-xl border border-gray-200 bg-white p-6 max-md:p-4">
                <div className="grid grid-cols-1 gap-4 max-md:gap-3 md:grid-cols-[20%_1fr_auto]">
                  <div>
                    <Label htmlFor="select-format" className="text-base font-medium">
                      <span className="inline-flex items-center gap-1">
                        {t('item.import-update:form.file.charset')}
                        <HintTooltipAuto i18nKey="item.import-update:form.file.charset" />
                      </span>
                    </Label>
                    <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                      <SelectTrigger id="select-format" className="w-full bg-white">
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
                      {t('item.import-update:form.file.label')}
                    </Label>
                    <FileInput
                      key={fileInputKey}
                      id="csv-file"
                      placeholder={t('item.import-update:form.file.placeholder')}
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null;
                        setSelectedFile(file);
                        setStatus('idle');
                        setIsUploaded(false);
                        setErrorDetails([]);
                        setSuccessCount(0);
                      }}
                      accept=".csv"
                      buttonText={t('item.import-update:form.file.button')}
                    />
                    {selectedFile && (
                      <p className="mt-2 text-sm text-gray-600">
                        {t('item.import-update:form.file.selected', {
                          fileName: selectedFile.name,
                        })}
                      </p>
                    )}
                  </div>
                  <div
                    className={`flex max-md:flex-col max-md:items-stretch max-md:gap-2 ${selectedFile ? 'items-center' : 'items-end'}`}
                  >
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={handleItemsCsvDownload}
                      disabled={isExportingForUpsert}
                      className="max-md:w-full"
                    >
                      <DownloadIcon className="mr-1" />
                      {t('item.import-update:form.allItems')}
                    </Button>
                  </div>
                </div>

                <div className="mt-6 max-md:mt-4 flex justify-center">
                  <Button
                    type="button"
                    onClick={handleUpload}
                    disabled={!selectedFile || csvImportUpsertMutation.isPending}
                    className="max-md:w-full"
                  >
                    {csvImportUpsertMutation.isPending
                      ? t('item.import-update:form.uploading')
                      : t('item.import-update:form.submitButton')}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {isUploaded && status !== 'idle' && (
        <div className="px-6 max-md:px-4 pb-8 max-md:pb-6">
          <h3 className="font-semibold max-md:text-base">
            {t('item.import-update:result.title')}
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
              {t('item.import-update:result.error.description')}
            </div>
          )}

          <div className="mt-2 rounded-xl bg-gray-50 p-6 max-md:p-4">
            {status === 'success' && (
              <div className="mt-6 max-md:mt-4 flex flex-col items-center justify-center rounded-lg px-6 max-md:px-4 py-12 max-md:py-8 text-center">
                <CheckCircleFilledIcon className="h-14 w-14 text-emerald-500" />
                <p className="mt-4 ">
                  {t('item.import-update:result.success.description', { count: successCount })}
                </p>
                <Button className="mt-6" variant="outline" type="button" onClick={handleBackToList}>
                  {t('item.import-update:result.success.button')}
                </Button>
              </div>
            )}

            {status === 'error' && errorDetails.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-12 text-sm gap-4 max-md:gap-2 rounded-t-lg px-2">
                <div className="col-span-1">
                  {t('item.import-update:result.error.header.rowNumber')}
                </div>
                <div className="col-span-1 md:col-span-11">
                  {t('item.import-update:result.error.header.message')}
                </div>
                <div className="col-span-1 md:col-span-12">
                  {errorDetails.map((error, index) => (
                    <div
                      key={`${error.rowNumber ?? 'unknown'}-${index}`}
                      className="rounded-lg border border-red-200 bg-red-50 grid grid-cols-1 md:grid-cols-12 max-md:gap-1 gap-0 p-3 mb-2"
                    >
                      <div className="text-sm font-semibold text-red-800 col-span-1 md:col-span-1">
                        {t('item.import-create:result.error.rowLabel', {
                          rowNumber: error.rowNumber ?? '-',
                        })}
                      </div>
                      <div className="flex text-sm font-semibold text-red-800 col-span-1 md:col-span-11">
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
      <FeatureCardFooter className="mt-0 max-md:flex-col max-md:gap-2">
        <Button
          variant="outline"
          type="button"
          onClick={handleBackToList}
          className="max-md:w-full"
        >
          {t('item.import-update:footer.cancelButton')}
        </Button>
      </FeatureCardFooter>
    </FeatureCard>
  );
};
