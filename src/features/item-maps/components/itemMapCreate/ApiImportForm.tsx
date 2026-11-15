import { Button, CloudDownloadIcon, toast } from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch } from 'react';
import { ITEM_MAPPING_STATUS } from '../../../../shared/constants/const';
import type { InternalGetItemMapsResponseDto } from '../../dtos/item-map-dto';
import type { CreateItemMapFormType } from '../../form';
import { useImportItemMapFromECSiteApi } from '../../hooks';
import { ImportResult } from './ImportResult';

interface ApiImportFormProps {
  custShopCode: string;
  importResultsForm: CreateItemMapFormType[];
  setImportResultsForm: Dispatch<CreateItemMapFormType[]>;
}

export const ApiImportForm = ({
  custShopCode,
  importResultsForm,
  setImportResultsForm,
}: ApiImportFormProps) => {
  const { mutateAsync: importFromApi, isPending } = useImportItemMapFromECSiteApi();

  const handleImport = async () => {
    try {
      const result = await importFromApi(custShopCode);

      setImportResultsForm(
        result
          .filter(
            (item: InternalGetItemMapsResponseDto) =>
              item.mappingStatus !== ITEM_MAPPING_STATUS.MAPPED,
          )
          .map((item: InternalGetItemMapsResponseDto) => {
            const isMasterExist =
              item.mappingStatus !== ITEM_MAPPING_STATUS.NOT_EXIST_IN_ITEM_MASTER;
            const isItemMapExist = item.mappingStatus === ITEM_MAPPING_STATUS.MAPPED;
            return {
              custShopCode: item.custShopCode,
              itemNo: item.itemNo,
              ecItemNo: item.ecItemNo,
              syncStockFlag: isItemMapExist ? false : item.syncStockFlag,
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
      console.error('API import error:', error);
      toast.error(t('item.map-create:apiImport.error.message'));
    }
  };

  return (
    <>
      {importResultsForm.length > 0 ? (
        <ImportResult
          importResultsForm={importResultsForm}
          setImportResultsForm={setImportResultsForm}
        />
      ) : (
        <div className="flex flex-col items-center justify-center py-12 max-md:py-8 max-md:px-4">
          <div className="mb-6">
            <CloudDownloadIcon className="h-12 w-12 text-primary" />
          </div>

          <p className="text-gray-700 text-center mb-8 px-4 max-md:mb-6">
            Connect to the configured shop API and load the latest item data.
          </p>

          <Button
            type="button"
            variant="default"
            onClick={handleImport}
            disabled={isPending}
            className="bg-teal-500 hover:bg-teal-600 text-white max-md:w-full"
          >
            {isPending ? t('common:loading') : 'Import Data'}
          </Button>
        </div>
      )}
    </>
  );
};
