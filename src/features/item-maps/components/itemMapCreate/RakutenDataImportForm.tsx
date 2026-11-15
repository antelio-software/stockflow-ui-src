import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  FileInput,
  InfoCircleFilledIcon,
  Label,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch } from 'react';
import { useEffect, useState } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { ITEM_MAPPING_STATUS } from '../../../../shared/constants/const';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useRakutenCredentialsQuery } from '../../../settings/shops/hooks';
import type { InternalGetItemMapsResponseDto } from '../../dtos/item-map-dto';
import type { CreateItemMapFormType } from '../../form';
import { useImportRakutenItemMapFromCsv } from '../../hooks';
import { ImportResult } from './ImportResult';

const RAKUTEN_RMS_LOGIN_URL = 'https://glogin.rms.rakuten.co.jp/?flow=new&sp_id=1';

interface RakutenDataImportFormProps {
  custShopCode: string;
  importResultsForm: CreateItemMapFormType[];
  setImportResultsForm: Dispatch<CreateItemMapFormType[]>;
}

interface RakutenImportFormType {
  normalItemCsv?: File | null;
  itemCsv?: File | null;
  selectCsv?: File | null;
}

const rakutenImportSchema = yup.object({
  normalItemCsv: yup.mixed<File>().nullable(),
  itemCsv: yup.mixed<File>().nullable(),
  selectCsv: yup.mixed<File>().nullable(),
});

export const RakutenDataImportForm = ({
  custShopCode,
  importResultsForm,
  setImportResultsForm,
}: RakutenDataImportFormProps) => {
  const { data: credentials } = useRakutenCredentialsQuery(custShopCode);
  const { mutateAsync: importRakutenCsv, isPending } = useImportRakutenItemMapFromCsv();

  // "sku-project" (After SKU) or "legacy" (Before SKU)
  const [activeTab, setActiveTab] = useState<string>('sku-project');

  useEffect(() => {
    if (credentials) {
      if (credentials.isSkuProjectApplied) {
        setActiveTab('sku-project');
      } else {
        setActiveTab('legacy');
      }
    }
  }, [credentials]);

  const { control, handleSubmit } = useForm<RakutenImportFormType>({
    resolver: yupResolver(rakutenImportSchema) as Resolver<RakutenImportFormType>,
    defaultValues: {
      normalItemCsv: null,
      itemCsv: null,
      selectCsv: null,
    },
  });

  const onSubmit = async (data: RakutenImportFormType) => {
    try {
      const allResults: InternalGetItemMapsResponseDto[] = [];

      if (activeTab === 'sku-project') {
        if (!data.normalItemCsv) {
          toast.error(t('item.map-create:form.csvFile.validation.required'));
          return;
        }
        const result = await importRakutenCsv({
          variant: 'sku',
          custShopCode,
          csvFile: data.normalItemCsv,
        });
        allResults.push(...result);
      } else {
        if (!data.itemCsv) {
          toast.error(t('item.map-create:form.csvFile.validation.required'));
          return;
        }
        if (!data.selectCsv) {
          toast.error(t('item.map-create:dataImport.rakuten.legacy.selectCsv.validation.required'));
          return;
        }

        const result = await importRakutenCsv({
          variant: 'legacy',
          custShopCode,
          csvFile: data.itemCsv,
          selectCsvFile: data.selectCsv,
        });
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
    } catch (error) {
      console.error('Import error:', error);
      toast.error(t('item.map-create:dataImport.error.message'));
    }
  };

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6 max-md:mt-4">
        <div className="border-b border-gray-200">
          <div className="max-md:-mx-4 max-md:px-4 max-md:overflow-x-auto max-md:pb-1">
            <TabsList className="max-md:flex-nowrap max-md:w-max">
              <TabsTrigger
                value="sku-project"
                className="flex items-center gap-2 max-md:whitespace-nowrap"
              >
                <Badge size="sm" className="border-green-500 text-green-500 bg-white rounded-md">
                  {t('item.map-create:dataImport.rakuten.skuProject.badgeLabel')}
                </Badge>
                {t('item.map-create:dataImport.rakuten.skuProject.tabLabel')}
              </TabsTrigger>
              <TabsTrigger
                value="legacy"
                className="flex items-center gap-2 max-md:whitespace-nowrap"
              >
                <Badge size="sm" className="border-gray-400 text-gray-500 bg-white rounded-md">
                  {t('item.map-create:dataImport.rakuten.legacy.badgeLabel')}
                </Badge>
                {t('item.map-create:dataImport.rakuten.legacy.tabLabel')}
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="sku-project" className="mt-0">
          <div className="mt-3 pb-4 bg-gray-50 border-gray-200 border px-4 max-md:px-3 rounded-lg">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm mb-6 max-md:mb-4">
                <div className="flex items-start gap-2 text-blue-900">
                  <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
                  <div>
                    <div className="font-bold mb-1">
                      {t('item.map-create:dataImport.rakuten.skuProject.title')}
                    </div>
                    <div className="whitespace-pre-line">
                      {t('item.map-create:dataImport.rakuten.skuProject.description')}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <Label htmlFor="normalItemCsv" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('item.map-create:dataImport.rakuten.skuProject.fileLabel')}
                    <HintTooltipAuto i18nKey="item.map-create:dataImport.rakuten.skuProject.fileLabel" />
                  </span>
                </Label>
                <Controller
                  name="normalItemCsv"
                  control={control}
                  render={({ field }) => (
                    <FileInput
                      id="normalItemCsv"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        field.onChange(file);
                      }}
                      accept=".csv"
                      buttonText={t('item.map-create:form.csvFile.buttonLabel')}
                      placeholder={t('item.map-create:form.csvFile.placeholder')}
                    />
                  )}
                />
              </div>

              <div className="mt-4 mb-4">
                <a
                  href={RAKUTEN_RMS_LOGIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-900 hover:underline flex items-center gap-1"
                >
                  Rakuten RMS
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
              </div>

              <Separator className="my-4 max-md:my-3" />

              <div className="mt-6 max-md:mt-4 flex justify-end max-md:justify-stretch">
                <Button
                  type="submit"
                  variant="default"
                  size="lg"
                  className="bg-teal-500 hover:bg-teal-600 text-white max-md:w-full"
                  disabled={isPending}
                >
                  {isPending
                    ? t('item.map-create:dataImport.processing')
                    : t('item.map-create:dataImport.rakuten.uploadButton')}
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>

        <TabsContent value="legacy" className="mt-0">
          <div className="mt-3 pb-4 bg-gray-50 border-gray-200 border px-4 max-md:px-3 rounded-lg">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-4 max-md:p-3 text-sm mb-6 max-md:mb-4">
                <div className="flex items-start gap-2 text-blue-900">
                  <InfoCircleFilledIcon className="h-4 w-4 mt-0.5 flex-shrink-0 text-[#557DFF]" />
                  <div>
                    <div className="font-bold mb-1">
                      {t('item.map-create:dataImport.rakuten.legacy.title')}
                    </div>
                    <div>{t('item.map-create:dataImport.rakuten.legacy.description')}</div>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <Label htmlFor="itemCsv" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('item.map-create:dataImport.rakuten.legacy.itemFileLabel')}
                    <HintTooltipAuto i18nKey="item.map-create:dataImport.rakuten.legacy.itemFileLabel" />
                  </span>
                </Label>
                <Controller
                  name="itemCsv"
                  control={control}
                  render={({ field }) => (
                    <FileInput
                      id="itemCsv"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        field.onChange(file);
                      }}
                      accept=".csv"
                      buttonText={t('item.map-create:form.csvFile.buttonLabel')}
                      placeholder={t('item.map-create:form.csvFile.placeholder')}
                    />
                  )}
                />
              </div>

              <div className="mb-4">
                <Label htmlFor="selectCsv" className="text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('item.map-create:dataImport.rakuten.legacy.selectFileLabel')}
                    <HintTooltipAuto i18nKey="item.map-create:dataImport.rakuten.legacy.selectFileLabel" />
                  </span>
                </Label>
                <Controller
                  name="selectCsv"
                  control={control}
                  render={({ field }) => (
                    <FileInput
                      id="selectCsv"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        field.onChange(file);
                      }}
                      accept=".csv"
                      buttonText={t('item.map-create:form.csvFile.buttonLabel')}
                      placeholder={t('item.map-create:form.csvFile.placeholder')}
                    />
                  )}
                />
              </div>

              <div className="mt-4 mb-4">
                <a
                  href={RAKUTEN_RMS_LOGIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-900 hover:underline flex items-center gap-1"
                >
                  Rakuten RMS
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
              </div>

              <Separator className="my-4 max-md:my-3" />

              <div className="mt-6 max-md:mt-4 flex justify-end max-md:justify-stretch">
                <Button
                  type="submit"
                  variant="default"
                  size="lg"
                  className="bg-teal-500 hover:bg-teal-600 text-white max-md:w-full"
                  disabled={isPending}
                >
                  {isPending
                    ? t('item.map-create:dataImport.processing')
                    : t('item.map-create:dataImport.rakuten.uploadButton')}
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>
      {importResultsForm.length > 0 && (
        <div className="mt-6 max-md:mt-4">
          <ImportResult
            importResultsForm={importResultsForm}
            setImportResultsForm={setImportResultsForm}
          />
        </div>
      )}
    </>
  );
};
