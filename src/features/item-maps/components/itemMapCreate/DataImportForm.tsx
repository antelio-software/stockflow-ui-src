import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  FileInput,
  FileTextIcon,
  InfoCircleFilledIcon,
  Label,
  Separator,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch } from 'react';
import { useMemo, useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { EC_SITE_CODE, ITEM_MAPPING_STATUS } from '../../../../shared/constants/const';
import {
  MAKESHOP_URL,
  QOO10_QSM_URL,
  SHOP_SERVE_ADMIN_URL,
  STORE_CREATOR_PRO_LOGIN_URL,
} from '../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { getErrorMessage } from '../../../../utils/axiosUtil';
import type { InternalGetItemMapsResponseDto } from '../../dtos/item-map-dto';
import { getEcImportConfig, parseExcelFile } from '../../ec-import-config';
import {
  type CreateItemMapFormType,
  type DataImportItemMapFormType,
  dataImportItemMapSchema,
  excelFileFormatConfig,
} from '../../form';
import {
  useImportItemMapFromCsv,
  useImportItemMapFromMakeshopCsv,
  useImportItemMapFromQoo10Csv,
  useImportItemMapFromShopserveCsv,
  useImportItemMapFromYahooCsv,
} from '../../hooks';
import { ImportResult } from './ImportResult';

interface DataImportFormProps {
  custShopCode: string;
  ecSiteCode?: string;
  apiAvailable?: boolean;
  importResultsForm: CreateItemMapFormType[];
  setImportResultsForm: Dispatch<CreateItemMapFormType[]>;
}

export const DataImportForm = ({
  custShopCode,
  ecSiteCode,
  apiAvailable,
  importResultsForm,
  setImportResultsForm,
}: DataImportFormProps) => {
  const [csvImportErrorMessage, setCsvImportErrorMessage] = useState<string | null>(null);
  const importConfig = useMemo(
    () => getEcImportConfig(ecSiteCode, { apiAvailable }),
    [ecSiteCode, apiAvailable],
  );

  const allowMultiple = ecSiteCode === EC_SITE_CODE.YAHOO && apiAvailable === true;

  const isQoo10WithApi = ecSiteCode === EC_SITE_CODE.QOO10 && apiAvailable === true;

  const isMakeshopWithApi =
    (ecSiteCode === EC_SITE_CODE.MAKE_SHOP || ecSiteCode === EC_SITE_CODE.MAKE_SHOP_V2) &&
    apiAvailable === true;

  // biome-ignore lint/correctness/useExhaustiveDependencies: t from i18next is stable
  const schema = useMemo(() => {
    const fileFormatConfig =
      importConfig.fileFormat === 'excel' ? excelFileFormatConfig : undefined;
    const requireOptionCsvFile = isQoo10WithApi;
    return dataImportItemMapSchema(t, fileFormatConfig, requireOptionCsvFile);
  }, [importConfig.fileFormat, t, isQoo10WithApi]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<DataImportItemMapFormType>({
    resolver: yupResolver(schema) as Resolver<DataImportItemMapFormType>,
    defaultValues: {
      csvFile: null,
      optionCsvFile: null,
    },
  });

  const { mutateAsync: importCsv, isPending } = useImportItemMapFromCsv();
  const { mutateAsync: importMakeshopCsv, isPending: isMakeshopPending } =
    useImportItemMapFromMakeshopCsv();
  const { mutateAsync: importShopserveCsv, isPending: isShopservePending } =
    useImportItemMapFromShopserveCsv();
  const { mutateAsync: importYahooCsv, isPending: isYahooPending } = useImportItemMapFromYahooCsv();
  const { mutateAsync: importQoo10Csv, isPending: isQoo10Pending } = useImportItemMapFromQoo10Csv();

  const onSubmit = async (data: DataImportItemMapFormType) => {
    if (!data.csvFile) {
      toast.error(t('item.map-create:form.csvFile.validation.required'));
      return;
    }

    setCsvImportErrorMessage(null);

    try {
      const files = Array.isArray(data.csvFile) ? data.csvFile : [data.csvFile];

      if (importConfig.fileFormat === 'excel') {
        const allResults: CreateItemMapFormType[] = [];
        for (const file of files) {
          const results = await parseExcelFile(file, custShopCode, importConfig);
          allResults.push(...results);
        }
        setImportResultsForm(allResults);
        toast.success(t('item.map-create:dataImport.success'));
      } else {
        const shouldUseShopserveFormatApi =
          ecSiteCode === EC_SITE_CODE.SHOP_SERVE && apiAvailable === true;
        const shouldUseYahooFormatApi = ecSiteCode === EC_SITE_CODE.YAHOO && apiAvailable === true;
        const shouldUseQoo10FormatApi = ecSiteCode === EC_SITE_CODE.QOO10 && apiAvailable === true;

        if (shouldUseQoo10FormatApi) {
          if (!data.optionCsvFile) {
            toast.error(t('item.map-create:form.optionCsvFile.validation.required'));
            return;
          }
          const result = await importQoo10Csv({
            custShopCode,
            csvFile: files[0],
            optionCsvFile: data.optionCsvFile,
          });
          setImportResultsForm(
            result
              .filter((item) => item.mappingStatus !== ITEM_MAPPING_STATUS.MAPPED)
              .map((item) => {
                const isMasterExist =
                  item.mappingStatus !== ITEM_MAPPING_STATUS.NOT_EXIST_IN_ITEM_MASTER;
                const isItemMapExist = item.mappingStatus === ITEM_MAPPING_STATUS.MAPPED;
                return {
                  custShopCode: item.custShopCode,
                  itemNo: item.itemNo,
                  ecItemNo: item.ecItemNo,
                  syncStockFlag: isItemMapExist ? false : isMasterExist,
                  isTarget: isItemMapExist ? false : isMasterExist,
                  ecItemSKUNo: item.ecItemSKUNo,
                  itemName: item.itemName,
                  isMasterExist: isMasterExist,
                  isItemMapExist: isItemMapExist,
                };
              }),
          );
          toast.success(t('item.map-create:dataImport.success'));
          return;
        }

        const allResults: InternalGetItemMapsResponseDto[] = [];
        for (const file of files) {
          let result: InternalGetItemMapsResponseDto[];
          if (shouldUseShopserveFormatApi) {
            result = await importShopserveCsv({ custShopCode, csvFile: file });
          } else if (shouldUseYahooFormatApi) {
            result = await importYahooCsv({ custShopCode, csvFile: file });
          } else if (isMakeshopWithApi) {
            result = await importMakeshopCsv({
              custShopCode,
              csvFile: file,
              optionCsvFile: data.optionCsvFile ?? null,
            });
          } else {
            result = await importCsv({
              custShopCode,
              csvFile: file,
            });
          }
          allResults.push(...result);
        }

        setImportResultsForm(
          allResults
            .filter((item) => item.mappingStatus !== ITEM_MAPPING_STATUS.MAPPED)
            .map((item) => {
              const isMasterExist =
                item.mappingStatus !== ITEM_MAPPING_STATUS.NOT_EXIST_IN_ITEM_MASTER;
              const isItemMapExist = item.mappingStatus === ITEM_MAPPING_STATUS.MAPPED;
              return {
                custShopCode: item.custShopCode,
                itemNo: item.itemNo,
                ecItemNo: item.ecItemNo,
                syncStockFlag: isItemMapExist ? false : isMasterExist,
                isTarget: isItemMapExist ? false : isMasterExist,
                ecItemSKUNo: item.ecItemSKUNo,
                itemName: item.itemName,
                isMasterExist: isMasterExist,
                isItemMapExist: isItemMapExist,
              };
            }),
        );
        toast.success(t('item.map-create:dataImport.success'));
      }
    } catch (error) {
      const shouldUseShopserveFormatApi =
        ecSiteCode === EC_SITE_CODE.SHOP_SERVE && apiAvailable === true;
      const shouldUseYahooFormatApi = ecSiteCode === EC_SITE_CODE.YAHOO && apiAvailable === true;
      const shouldUseQoo10FormatApi = ecSiteCode === EC_SITE_CODE.QOO10 && apiAvailable === true;
      if (
        importConfig.fileFormat === 'csv' &&
        !shouldUseShopserveFormatApi &&
        !shouldUseYahooFormatApi &&
        !shouldUseQoo10FormatApi &&
        !isMakeshopWithApi
      ) {
        setCsvImportErrorMessage(
          getErrorMessage(error, t('item.map-create:dataImport.error.message')),
        );
        return;
      }

      toast.error(t('item.map-create:dataImport.error.message'));
    }
  };

  const handleTemplateDownload = () => {
    const link = document.createElement('a');
    link.href = '/templates/itemmap-template.csv';
    link.download = 'itemmap-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.info(t('item.map-create:dataImport.templateDownloading'));
  };

  const getLabel = () => {
    const label = importConfig.label;
    if (label.includes(':')) {
      return t(label);
    }
    return label;
  };

  const getPlaceholder = () => {
    const placeholder = importConfig.placeholder;
    if (placeholder.includes(':')) {
      return t(placeholder);
    }
    return placeholder;
  };

  const renderLabelWithoutParenthesizedSuffixOnMobile = (label: string) => {
    const matched = label.match(/^(.*?)(\s*\(.*\))$/);
    if (!matched) {
      return label;
    }

    const [, mainLabel, suffix] = matched;
    return (
      <>
        {mainLabel}
        <span className="max-md:hidden">{suffix}</span>
      </>
    );
  };

  return (
    <>
      <div className="mt-3 pb-4 bg-gray-50 border-gray-200 border px-4 max-md:px-3 rounded-lg">
        {importConfig.layout === 'stockflow' && ecSiteCode === EC_SITE_CODE.SHOP_SERVE && (
          <div className="mt-4 max-md:mt-3 rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm">
            <div className="flex items-start gap-2 text-blue-900">
              <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
              <div>
                <div className="font-semibold">
                  {t('item.map-create:dataImport.shopserveStockflowCsv.title')}
                </div>
                <div className="mt-1 whitespace-pre-line">
                  {t('item.map-create:dataImport.shopserveStockflowCsv.description')}
                </div>
              </div>
            </div>
          </div>
        )}
        {importConfig.layout === 'stockflow' && ecSiteCode === EC_SITE_CODE.YAHOO && (
          <div className="mt-4 max-md:mt-3 rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm">
            <div className="flex items-start gap-2 text-blue-900">
              <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
              <div>
                <div className="font-semibold">
                  {t('item.map-create:dataImport.yahooStockflowCsv.title')}
                </div>
                <div className="mt-1 whitespace-pre-line">
                  {t('item.map-create:dataImport.yahooStockflowCsv.description')}
                </div>
              </div>
            </div>
          </div>
        )}
        {importConfig.layout === 'stockflow' && ecSiteCode === EC_SITE_CODE.QOO10 && (
          <div className="mt-4 max-md:mt-3 rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm">
            <div className="flex items-start gap-2 text-blue-900">
              <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
              <div>
                <div className="font-semibold">
                  {t('item.map-create:dataImport.qoo10StockflowCsv.title')}
                </div>
                <div className="mt-1 whitespace-pre-line">
                  {t('item.map-create:dataImport.qoo10StockflowCsv.description')}
                </div>
              </div>
            </div>
          </div>
        )}
        {importConfig.layout === 'stockflow' && isMakeshopWithApi && (
          <div className="mt-4 max-md:mt-3 rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm">
            <div className="flex items-start gap-2 text-blue-900">
              <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
              <div>
                <div className="font-semibold">
                  {t('item.map-create:dataImport.makeshopStockflowCsv.title')}
                </div>
                <div className="mt-1 whitespace-pre-line">
                  {t('item.map-create:dataImport.makeshopStockflowCsv.description')}
                </div>
              </div>
            </div>
          </div>
        )}
        {importConfig.layout === 'stockflow' &&
          ecSiteCode !== EC_SITE_CODE.SHOP_SERVE &&
          ecSiteCode !== EC_SITE_CODE.YAHOO &&
          ecSiteCode !== EC_SITE_CODE.QOO10 &&
          !isMakeshopWithApi && (
            <div className="mt-4 max-md:mt-3 rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm">
              <div className="flex items-start gap-2 text-blue-900">
                <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
                <div>
                  <div className="font-semibold">
                    {t('item.map-create:dataImport.mallFormatCsv.title')}
                  </div>
                  <div className="mt-1 whitespace-pre-line">
                    {t('item.map-create:dataImport.mallFormatCsv.description')}
                  </div>
                </div>
              </div>
            </div>
          )}

        <div className="flex flex-col max-md:gap-3 md:flex-row md:items-start gap-4 pt-6 max-md:pt-4">
          <div className="flex-1 max-md:w-full min-w-0">
            <Label htmlFor="csvFile" className="text-base flex items-center gap-1">
              {!isMakeshopWithApi && (
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
              )}
              <span className="inline-flex items-center gap-1">
                {isQoo10WithApi
                  ? renderLabelWithoutParenthesizedSuffixOnMobile(
                      t('item.map-create:dataImport.qoo10StockflowCsv.csvFileLabel'),
                    )
                  : isMakeshopWithApi
                    ? renderLabelWithoutParenthesizedSuffixOnMobile(
                        t('item.map-create:dataImport.makeshopStockflowCsv.csvFileLabel'),
                      )
                    : getLabel()}
                <HintTooltipAuto
                  i18nKey="item.map-create:form.csvFile.label"
                  fallbackHintKey={
                    isQoo10WithApi
                      ? 'itemMapImportQoo10.csvFile'
                      : isMakeshopWithApi
                        ? 'itemMapImportMakeshop.csvFile'
                        : ecSiteCode === EC_SITE_CODE.YAHOO && apiAvailable
                          ? 'itemMapImportYahoo.csvFile'
                          : ecSiteCode === EC_SITE_CODE.SHOP_SERVE && apiAvailable
                            ? 'itemMapImportShopserve.csvFile'
                            : 'itemMapImport.csvFile'
                  }
                />
              </span>
            </Label>
            <Controller
              name="csvFile"
              control={control}
              render={({ field }) => (
                <FileInput
                  placeholder={
                    isQoo10WithApi
                      ? t('item.map-create:dataImport.qoo10StockflowCsv.csvFilePlaceholder')
                      : isMakeshopWithApi
                        ? t('item.map-create:dataImport.makeshopStockflowCsv.csvFilePlaceholder')
                        : getPlaceholder()
                  }
                  onChange={(e) => {
                    setCsvImportErrorMessage(null);
                    const selectedFiles = e.target.files;
                    if (!selectedFiles || selectedFiles.length === 0) {
                      field.onChange(null);
                      return;
                    }
                    if (allowMultiple) {
                      const filesArray = Array.from(selectedFiles);
                      console.info('Selected files:', filesArray);
                      field.onChange(filesArray);
                    } else {
                      const file = selectedFiles[0];
                      console.info('Selected file:', file);
                      field.onChange(file);
                    }
                  }}
                  accept={importConfig.acceptExtensions}
                  buttonText={t('item.map-create:form.csvFile.buttonLabel')}
                  multiple={allowMultiple}
                />
              )}
            />
            {errors.csvFile && (
              <p className="text-red-500 text-sm mt-1">{errors.csvFile.message}</p>
            )}
            {csvImportErrorMessage && (
              <p className="text-red-500 text-sm mt-1">{csvImportErrorMessage}</p>
            )}
          </div>
          {importConfig.showTemplateDownload && (
            <div className="max-md:w-full pt-[25px]">
              <Button
                variant="outline"
                size="lg"
                onClick={handleTemplateDownload}
                className="max-md:w-full"
              >
                <FileTextIcon className="mr-2" />
                {t('item.map-create:dataImport.templateButton')}
              </Button>
            </div>
          )}
        </div>
        {(isQoo10WithApi || isMakeshopWithApi) && (
          <div className="flex flex-col max-md:gap-3 md:flex-row md:items-end gap-4 pt-6 max-md:pt-4">
            <div className="flex-1 max-md:w-full min-w-0">
              <Label htmlFor="optionCsvFile" className="text-base flex items-center gap-1">
                {isQoo10WithApi && (
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                )}
                <span className="inline-flex items-center gap-1">
                  {isQoo10WithApi
                    ? renderLabelWithoutParenthesizedSuffixOnMobile(
                        t('item.map-create:dataImport.qoo10StockflowCsv.optionCsvFileLabel'),
                      )
                    : renderLabelWithoutParenthesizedSuffixOnMobile(
                        t('item.map-create:dataImport.makeshopStockflowCsv.optionCsvFileLabel'),
                      )}
                  <HintTooltipAuto
                    i18nKey="item.map-create:form.optionCsvFile.label"
                    fallbackHintKey={
                      isQoo10WithApi
                        ? 'itemMapImportQoo10.optionCsvFile'
                        : 'itemMapImportMakeshop.optionCsvFile'
                    }
                  />
                </span>
              </Label>
              <Controller
                name="optionCsvFile"
                control={control}
                render={({ field }) => (
                  <FileInput
                    placeholder={
                      isQoo10WithApi
                        ? t('item.map-create:dataImport.qoo10StockflowCsv.optionCsvFilePlaceholder')
                        : t('item.map-create:form.csvFile.placeholder')
                    }
                    onChange={(e) => {
                      const selectedFiles = e.target.files;
                      if (!selectedFiles || selectedFiles.length === 0) {
                        field.onChange(null);
                        return;
                      }
                      const file = selectedFiles[0];
                      console.info('Selected optionCsvFile:', file);
                      field.onChange(file);
                    }}
                    accept={importConfig.acceptExtensions}
                    buttonText={t('item.map-create:form.csvFile.buttonLabel')}
                    multiple={false}
                  />
                )}
              />
              {errors.optionCsvFile && (
                <p className="text-red-500 text-sm mt-1">{errors.optionCsvFile.message}</p>
              )}
            </div>
          </div>
        )}
        <Separator className="my-4 max-md:my-3" />
        <div
          className={
            importConfig.layout === 'stockflow'
              ? 'mt-6 max-md:mt-4 flex flex-col max-md:gap-3 md:flex-row md:items-center md:justify-between'
              : 'mt-6 max-md:mt-4 flex justify-center'
          }
        >
          {importConfig.layout === 'stockflow' && ecSiteCode === EC_SITE_CODE.YAHOO ? (
            <a
              href={STORE_CREATOR_PRO_LOGIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-700 hover:underline inline-flex items-center gap-1"
            >
              {t('item.map-create:dataImport.yahooStockflowCsv.storeCreatorProButton')}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="External link"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          ) : importConfig.layout === 'stockflow' && ecSiteCode === EC_SITE_CODE.SHOP_SERVE ? (
            <a
              href={SHOP_SERVE_ADMIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-700 hover:underline inline-flex items-center gap-1"
            >
              {t('item.map-create:dataImport.shopserveStockflowCsv.shopserveLink')}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="External link"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          ) : importConfig.layout === 'stockflow' && ecSiteCode === EC_SITE_CODE.QOO10 ? (
            <a
              href={QOO10_QSM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-700 hover:underline inline-flex items-center gap-1"
            >
              {t('item.map-create:dataImport.qoo10StockflowCsv.qsmButton')}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="External link"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          ) : importConfig.layout === 'stockflow' && isMakeshopWithApi ? (
            <a
              href={MAKESHOP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-700 hover:underline inline-flex items-center gap-1"
            >
              {t('item.map-create:dataImport.makeshopStockflowCsv.makeshopButton')}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                role="img"
                aria-label="External link"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          ) : (
            <span />
          )}
          <Button
            type="submit"
            variant="default"
            size="lg"
            onClick={handleSubmit(onSubmit)}
            disabled={
              isPending ||
              isMakeshopPending ||
              isShopservePending ||
              isYahooPending ||
              isQoo10Pending
            }
            className="max-md:w-full"
          >
            {isPending ||
            isMakeshopPending ||
            isShopservePending ||
            isYahooPending ||
            isQoo10Pending
              ? t('item.map-create:dataImport.processing')
              : t('item.map-create:dataImport.upload')}
          </Button>
        </div>
      </div>
      {importResultsForm.length > 0 && (
        <ImportResult
          importResultsForm={importResultsForm}
          setImportResultsForm={setImportResultsForm}
        />
      )}
    </>
  );
};
