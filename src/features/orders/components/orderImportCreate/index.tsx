import {
  Badge,
  Button,
  CheckCircleFilledIcon,
  FileInput,
  FileTextIcon,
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
import { useMemo, useState } from 'react';
import { getCsvFormatOptions } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import type { ImportStatus } from '../../../../shared/constants/ui';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { getErrorMessage } from '../../../../utils/axiosUtil';
import { useCsvFormatsQuery } from '../../../settings/csvFormats/hooks';
import {
  useOrderCsvImportExecute,
  useOrderCsvImportRequest,
  useOrderCsvTemplateDownload,
} from '../../hooks';

export const OrderImportCreate = () => {
  const navigate = useNavigate();
  const [selectedImportFormat, setSelectedImportFormat] = useState<string>('');
  const [selectedEncoding, setSelectedEncoding] = useState<string>('auto');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedItemFile, setSelectedItemFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState<number>(0);
  const [itemFileInputKey, setItemFileInputKey] = useState<number>(0);
  const [isUploaded, setIsUploaded] = useState<boolean>(false);
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [successCount, setSuccessCount] = useState<number>(0);
  const [errorDetails, setErrorDetails] = useState<
    Array<{
      rowNumber?: number;
      message: string;
    }>
  >([]);
  const orderCsvImportMutation = useOrderCsvImportRequest();
  const orderCsvImportExecuteMutation = useOrderCsvImportExecute();
  const { downloadOrderTemplate, isDownloadingOrderTemplate } = useOrderCsvTemplateDownload();
  const { data: csvFormats, isLoading: isCsvFormatsLoading } = useCsvFormatsQuery();
  const csvEncodingOptions = getCsvFormatOptions(t);

  const selectedCsvFormat = useMemo(
    () => csvFormats?.find((format) => format.importFormatID === selectedImportFormat),
    [csvFormats, selectedImportFormat],
  );

  const isFileSeparated = Boolean(selectedCsvFormat?.fileSeparatedFlag);

  const csvFormatOptions = useMemo(() => {
    if (!csvFormats?.length) {
      return [];
    }

    return csvFormats
      .map((format) => {
        const value = format.importFormatID ?? '';
        const label = format.importFormatname ?? value;

        if (!value) {
          return null;
        }

        return {
          value,
          label,
        };
      })
      .filter((option): option is { value: string; label: string } => option !== null);
  }, [csvFormats]);

  const normalizeCharacterEncoding = (value: string) => value.toLowerCase();

  const handleChangeTab = (value: string) => {
    if (value === 'history') {
      navigate({ to: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path });
    }
  };

  const handleTemplateDownload = async () => {
    if (!selectedImportFormat) {
      toast.error(t('order.import-create:toast.formatRequired'));
      return;
    }
    try {
      await downloadOrderTemplate({
        importFormatId: selectedImportFormat,
        formatName: selectedCsvFormat?.importFormatname ?? selectedImportFormat,
      });
    } catch (error) {
      toast.error(getErrorMessage(error, t('order.import-create:toast.templateDownloadFailed')));
    }
  };

  const handleNavigateToSettings = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_IMPORT].path });
  };

  const handleUpload = async () => {
    if (!selectedImportFormat) {
      toast.error(t('order.import-create:toast.formatRequired'));
      return;
    }
    if (!selectedFile) {
      toast.error(t('order.import-create:toast.fileRequired'));
      return;
    }

    if (isFileSeparated && !selectedItemFile) {
      toast.error(t('order.import-create:toast.fileRequired'));
      return;
    }

    const currentFile = selectedFile;
    const currentItemFile = isFileSeparated ? selectedItemFile : null;
    try {
      const response = await orderCsvImportMutation.mutateAsync({
        importFormatId: selectedImportFormat,
        characterEncoding: normalizeCharacterEncoding(selectedEncoding),
        ecOrderCsv: currentFile,
        itemCsv: currentItemFile ?? undefined,
      });

      const rawErrors = Array.isArray(response.data) ? response.data : [];
      const normalizedErrors = rawErrors.map((error) => {
        const rowNumber =
          typeof error.rowNo === 'number' && Number.isFinite(error.rowNo)
            ? Math.trunc(error.rowNo)
            : null;
        return {
          rowNumber: rowNumber && rowNumber > 0 ? rowNumber : undefined,
          message: error.error?.message || t('order.import-create:toast.uploadFailed'),
        };
      });

      if (response.status === 400 || normalizedErrors.length > 0) {
        setStatus('error');
        setErrorDetails(normalizedErrors);
        setSuccessCount(0);
      } else {
        const batchNo =
          response.status === 202 && !Array.isArray(response.data)
            ? (response.data as { batchNo?: string }).batchNo
            : undefined;

        if (!batchNo) {
          throw new Error('Missing batchNo from import request response');
        }

        await orderCsvImportExecuteMutation.mutateAsync({
          batchNo,
          importFormatId: selectedImportFormat,
          characterEncoding: normalizeCharacterEncoding(selectedEncoding),
          ecOrderCsv: currentFile,
          itemCsv: currentItemFile ?? undefined,
        });

        setStatus('success');
        setErrorDetails([]);
        setSuccessCount(1);
      }
      setIsUploaded(true);
    } catch (error) {
      console.error('CSV upload error:', error);
      const apiErrorMessages =
        (error as { errors?: Array<{ error?: { message?: string } }> })?.errors
          ?.map((detail) => detail.error?.message)
          .filter((message): message is string => Boolean(message)) ?? [];
      const fallbackMessage = getErrorMessage(error, t('order.import-create:toast.uploadFailed'));
      const normalizedErrorDetails =
        apiErrorMessages.length > 0
          ? apiErrorMessages.map((message) => ({ message }))
          : [{ message: fallbackMessage }];

      setStatus('error');
      setErrorDetails(normalizedErrorDetails);
      setSuccessCount(0);
      setIsUploaded(true);
    } finally {
      setSelectedFile(null);
      setSelectedItemFile(null);
      setFileInputKey((prev) => prev + 1);
      setItemFileInputKey((prev) => prev + 1);
    }
  };

  const handleGoToHistory = () => {
    navigate({ to: PageDef[PageEnum.ORDER_IMPORT_HISTORY].path });
  };

  const handleBackToList = () => {
    navigate({ to: PageDef[PageEnum.ORDERS].path });
  };

  return (
    <FeatureCard className="max-md:mx-0">
      <div className="p-6 max-md:p-4 flex-1 flex flex-col gap-6">
        <Tabs value="create" onValueChange={handleChangeTab}>
          <TabsList>
            <TabsTrigger value="create">{t('order.import-create:tabs.create')}</TabsTrigger>
            <TabsTrigger value="history">{t('order.import-create:tabs.history')}</TabsTrigger>
          </TabsList>
          <TabsContent value="create">
            <div className="mt-6 flex flex-col gap-6">
              <div className="rounded-xl border border-gray-200 bg-white p-6 max-md:p-4">
                <div className="grid gap-4 md:grid-cols-[1fr_auto] items-end">
                  <div>
                    <Label htmlFor="import-format" className="text-base font-medium">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      <span className="inline-flex items-center gap-1">
                        {t('order.import-create:form.file.format')}
                        <HintTooltipAuto
                          i18nKey="order.import-create:form.file.format"
                          fallbackHintKey="orderImport.importFormatID"
                        />
                      </span>
                    </Label>
                    <Select
                      value={selectedImportFormat}
                      onValueChange={setSelectedImportFormat}
                      disabled={isCsvFormatsLoading || csvFormatOptions.length === 0}
                    >
                      <SelectTrigger id="import-format" className="w-full bg-white">
                        <SelectValue placeholder={t('order.import-create:form.file.format')} />
                      </SelectTrigger>
                      <SelectContent>
                        {csvFormatOptions.map((option) => {
                          return (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleNavigateToSettings}
                      className="max-md:w-full"
                    >
                      {t('order.import-create:form.toImportSttings')}
                    </Button>
                  </div>
                </div>

                {/* Second line: charset, order file, template button */}
                <div className="grid gap-4 md:grid-cols-[20%_1fr_auto] mt-6 items-end">
                  <div>
                    <Label htmlFor="import-charset" className="text-base font-medium">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      <span className="inline-flex items-center gap-1">
                        {t('order.import-create:form.file.charset')}
                        <HintTooltipAuto
                          i18nKey="order.import-create:form.file.charset"
                          fallbackHintKey="orderImport.characterEncoding"
                        />
                      </span>
                    </Label>
                    <Select value={selectedEncoding} onValueChange={setSelectedEncoding}>
                      <SelectTrigger id="import-charset">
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
                    <Label htmlFor="csv-file" className="text-base">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      <span className="inline-flex items-center gap-1">
                        {t('order.import-create:form.file.label')}
                        <HintTooltipAuto
                          i18nKey="order.import-create:form.file.label"
                          fallbackHintKey="orderImport.ecOrderCSV"
                        />
                      </span>
                    </Label>
                    <FileInput
                      key={fileInputKey}
                      id="csv-file"
                      placeholder={t('order.import-create:form.file.placeholder')}
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null;
                        setSelectedFile(file);
                        setIsUploaded(false);
                        setStatus('idle');
                        setErrorDetails([]);
                        setSuccessCount(0);
                      }}
                      accept=".csv"
                      buttonText={t('order.import-create:form.file.button')}
                    />
                    {selectedFile && (
                      <p className="mt-2 text-sm text-gray-600">
                        {t('order.import-create:form.file.selected', {
                          fileName: selectedFile.name,
                        })}
                      </p>
                    )}
                  </div>

                  <div className="max-md:w-full">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={handleTemplateDownload}
                      disabled={!selectedImportFormat || isDownloadingOrderTemplate}
                      className="max-md:w-full"
                    >
                      <FileTextIcon className="mr-2" />
                      {t('order.import-create:form.template')}
                    </Button>
                  </div>
                </div>

                {/* Third line (Yahoo format only): item file wide */}
                {isFileSeparated && (
                  <div className="mt-6">
                    <Label htmlFor="item-csv-file" className="text-base">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      <span className="inline-flex items-center gap-1">
                        {t('order.import-create:form.file.itemLabel')}
                        <HintTooltipAuto
                          i18nKey="order.import-create:form.file.itemLabel"
                          fallbackHintKey="orderImport.itemCSV"
                        />
                      </span>
                    </Label>
                    <FileInput
                      key={itemFileInputKey}
                      id="item-csv-file"
                      placeholder={t('order.import-create:form.file.placeholder')}
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null;
                        setSelectedItemFile(file);
                        setIsUploaded(false);
                        setStatus('idle');
                        setErrorDetails([]);
                        setSuccessCount(0);
                      }}
                      accept=".csv"
                      buttonText={t('order.import-create:form.file.button')}
                      className="w-full"
                    />
                    {selectedItemFile && (
                      <p className="mt-2 text-sm text-gray-600">
                        {t('order.import-create:form.file.selected', {
                          fileName: selectedItemFile.name,
                        })}
                      </p>
                    )}
                  </div>
                )}
                <div className="mt-6 flex justify-center max-md:justify-stretch">
                  <Button
                    type="button"
                    onClick={handleUpload}
                    disabled={
                      !selectedImportFormat ||
                      !selectedFile ||
                      (isFileSeparated && !selectedItemFile) ||
                      orderCsvImportMutation.isPending ||
                      orderCsvImportExecuteMutation.isPending
                    }
                    className="max-md:w-full"
                  >
                    {orderCsvImportMutation.isPending || orderCsvImportExecuteMutation.isPending
                      ? t('order.import-create:form.uploading')
                      : t('order.import-create:form.submitButton')}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {isUploaded && status !== 'idle' && (
        <div className="px-6 pb-8 max-md:px-4 max-md:pb-6">
          <h3 className="font-semibold">
            {t('order.import-create:result.title')}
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
              {t('order.import-create:result.error.description')}
            </div>
          )}

          <div className="mt-2 rounded-xl border border-gray-200 bg-white p-6">
            {status === 'success' && (
              <div className="mt-6 flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center">
                <CheckCircleFilledIcon className="h-14 w-14 text-emerald-500" />
                <p className="mt-4">
                  {t('order.import-create:result.success.description', { count: successCount })}
                </p>
                <Button
                  className="mt-6 max-md:w-full"
                  variant="outline"
                  type="button"
                  onClick={handleGoToHistory}
                >
                  {t('order.import-create:result.success.button')}
                </Button>
              </div>
            )}

            {status === 'error' && (
              <div className="space-y-3">
                {errorDetails.map((detail, index) => (
                  <div
                    key={`${detail.rowNumber ?? 'global'}-${detail.message}-${index}`}
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {detail.rowNumber ? (
                      <span className="mr-2 font-medium">
                        {t('order.import-create:result.error.header.rowNumber')}: {detail.rowNumber}
                      </span>
                    ) : null}
                    <span>{detail.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <FeatureCardFooter>
        <Button variant="outline" type="button" onClick={handleBackToList}>
          {t('order.import-create:footer.cancelButton')}
        </Button>
      </FeatureCardFooter>
    </FeatureCard>
  );
};
