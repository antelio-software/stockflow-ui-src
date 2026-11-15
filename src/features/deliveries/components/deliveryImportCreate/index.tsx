import {
  Badge,
  Button,
  CancelCircleFilledIcon,
  CheckCircleFilledIcon,
  Combobox,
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
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import { useDeliveryCsvImportMutation } from '../../hooks';

const TEMPLATE_PATH = '/templates/delivery_instruction_import_template.csv';
const TEMPLATE_FILE_NAME = 'Delivery Data Import Template.csv';

export const DeliveryImportCreate = () => {
  const navigate = useNavigate();
  const [selectedShopCode, setSelectedShopCode] = useState<string>('');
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
  const deliveryCsvImportMutation = useDeliveryCsvImportMutation();
  const csvEncodingOptions = getCsvFormatOptions(t);
  const { shops: shopOptions, isLoading: isLoadingShops } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shopOptions), [shopOptions]);

  const handleTemplateDownload = () => {
    const link = document.createElement('a');
    link.href = TEMPLATE_PATH;
    link.download = TEMPLATE_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    if (!selectedShopCode) {
      toast.error(t('delivery.import-create:toast.shopRequired'));
      return;
    }
    if (!selectedFile) {
      toast.error(t('delivery.import-create:toast.fileRequired'));
      return;
    }

    try {
      const response = await deliveryCsvImportMutation.mutateAsync({
        custShopCode: selectedShopCode,
        characterEncoding: selectedEncoding,
        csvFile: selectedFile,
      });
      const normalizedCreateCount = Number(response.createCount) || 0;
      const normalizedErrors =
        response.errors?.map((error, index) => {
          const lineNumber =
            typeof error.rowNo === 'number' && Number.isFinite(error.rowNo)
              ? Math.trunc(error.rowNo)
              : null;
          return {
            rowNumber: lineNumber && lineNumber > 0 ? lineNumber : index + 1,
            message: error.error?.message || t('delivery.import-create:toast.uploadFailed'),
          };
        }) ?? [];

      setSuccessCount(normalizedCreateCount);

      if (normalizedErrors.length > 0) {
        setStatus('error');
        setErrorDetails(normalizedErrors);
        setSuccessCount(0);
        toast.error(t('delivery.import-create:toast.uploadFailed'));
      } else {
        setStatus('success');
        setErrorDetails([]);
        setSuccessCount(normalizedCreateCount);
        toast.success(t('delivery.import-create:toast.uploadSuccess'));
      }
      setSelectedFile(null);
      setFileInputKey((prev) => prev + 1);
      setIsUploaded(true);
    } catch (error) {
      toast.error(getErrorMessage(error, t('delivery.import-create:toast.uploadFailed')));
      setStatus('idle');
      setErrorDetails([]);
      setSuccessCount(0);
      setIsUploaded(false);
    }
  };

  const isUploading = deliveryCsvImportMutation.isPending;

  const handleBackToList = () => {
    navigate({ to: PageDef[PageEnum.DELIVERIES].path });
  };

  return (
    <FeatureCard className="max-md:mx-0 max-md:mb-24">
      <div className="p-6 max-md:p-4 flex-1 flex flex-col gap-6">
        <Tabs value="create">
          <TabsList className="max-md:flex-wrap max-md:w-full">
            <TabsTrigger value="create">{t('delivery.import-create:tabs.create')}</TabsTrigger>
          </TabsList>
          <TabsContent value="create">
            <div className="mt-6 max-md:mt-4 flex flex-col gap-6 max-md:gap-4">
              <div className="rounded-xl border border-gray-200 bg-white p-6 max-md:p-4">
                <div className="grid grid-cols-1 gap-6 max-md:gap-4 md:grid-cols-6">
                  <div className="min-w-0 w-full md:col-span-2">
                    <Label htmlFor="import-format" className="text-base font-medium">
                      <span className="inline-flex items-center gap-1">
                        {t('delivery.import-create:form.shop.label')}
                        <HintTooltipAuto i18nKey="delivery.import-create:form.shop.label" />
                      </span>
                    </Label>
                    <Combobox
                      id="import-format"
                      className="w-full min-w-0 bg-white"
                      options={shopComboboxOptions}
                      value={selectedShopCode}
                      onValueChange={setSelectedShopCode}
                      disabled={isLoadingShops || shopOptions.length === 0}
                      placeholder={t('delivery.import-create:form.shop.placeholder')}
                      searchPlaceholder={t('delivery.import-create:form.shop.placeholder')}
                      emptyMessage={t('common:shopCombobox.emptyMessage')}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 max-md:gap-3 md:grid-cols-[20%_1fr_auto] mt-6">
                  <div>
                    <Label
                      htmlFor="encoding-select"
                      className="text-base font-medium text-gray-700"
                    >
                      <span className="inline-flex items-center gap-1">
                        {t('delivery.import-create:form.encoding.label')}
                        <HintTooltipAuto i18nKey="delivery.import-create:form.encoding.label" />
                      </span>
                    </Label>
                    <Select value={selectedEncoding} onValueChange={setSelectedEncoding}>
                      <SelectTrigger id="encoding-select" className="w-full bg-white">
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
                        {t('delivery.import-create:form.file.label')}
                        <HintTooltipAuto
                          i18nKey="delivery.import-create:form.file.label"
                          fallbackHintKey="deliveryImport.ecOrderCSV"
                        />
                      </span>
                    </Label>
                    <FileInput
                      key={fileInputKey}
                      id="delivery-csv-file"
                      placeholder={t('delivery.import-create:form.file.placeholder')}
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        setSelectedFile(file);
                        setIsUploaded(false);
                        setStatus('idle');
                        setErrorDetails([]);
                        setSuccessCount(0);
                      }}
                      accept=".csv"
                      buttonText={t('delivery.import-create:form.file.browse')}
                    />
                    {selectedFile && (
                      <p className="mt-2 text-sm text-gray-600">
                        {t('delivery.import-create:form.file.selected', {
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
                      onClick={handleTemplateDownload}
                      className="max-md:w-full"
                    >
                      <FileTextIcon className="mr-2" />
                      {t('delivery.import-create:form.template')}
                    </Button>
                  </div>
                </div>
                <div className="mt-6 flex justify-center">
                  <Button
                    type="button"
                    size="lg"
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="px-8 max-md:w-full"
                  >
                    {isUploading
                      ? t('delivery.import-create:form.uploading')
                      : t('delivery.import-create:form.submitButton')}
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
            {t('delivery.import-create:result.title')}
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
              {t('delivery.import-create:result.error.description')}
            </div>
          )}

          <div className="mt-2 rounded-xl bg-gray-50 p-6 max-md:p-4">
            {status === 'success' && (
              <div className="mt-6 max-md:mt-4 flex flex-col items-center justify-center rounded-lg px-6 max-md:px-4 py-12 max-md:py-8 text-center">
                <CheckCircleFilledIcon className="h-14 w-14 text-emerald-500" />
                <p className="mt-4">
                  {t('delivery.import-create:result.success.description', { count: successCount })}
                </p>
                <Button className="mt-6" variant="outline" type="button" onClick={handleBackToList}>
                  {t('delivery.import-create:result.success.button')}
                </Button>
              </div>
            )}

            {status === 'error' && errorDetails.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-12 text-sm gap-4 max-md:gap-2 rounded-t-lg px-2">
                <div className="col-span-1">
                  {t('delivery.import-create:result.error.header.rowNumber')}
                </div>
                <div className="col-span-1 md:col-span-11">
                  {t('delivery.import-create:result.error.header.message')}
                </div>
                <div className="col-span-1 md:col-span-12">
                  {errorDetails.map((error, index) => (
                    <div
                      key={`${error.rowNumber ?? 'unknown'}-${index}`}
                      className="rounded-lg border border-red-200 bg-red-50 grid grid-cols-1 md:grid-cols-12 max-md:gap-1 gap-0 p-3 mb-2"
                    >
                      <div className="text-sm font-semibold text-red-800 col-span-1 md:col-span-1">
                        {t('delivery.import-create:result.error.rowLabel', {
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
          {t('delivery.import-create:footer.backToList')}
        </Button>
      </FeatureCardFooter>
    </FeatureCard>
  );
};
