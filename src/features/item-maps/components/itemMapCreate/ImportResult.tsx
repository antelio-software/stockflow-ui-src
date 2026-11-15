import {
  ArrowCrossIcon,
  Badge,
  Checkbox,
  InlineNotification,
  Input,
  Label,
  Separator,
  Switch,
} from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch } from 'react';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import { ItemThumbnail } from '../../../../shared/parts/ItemImage';
import { StringUtil } from '../../../../utils/stringUtil';
import type { CreateItemMapFormType } from '../../form';

interface ImportResultProps {
  importResultsForm: CreateItemMapFormType[];
  setImportResultsForm: Dispatch<CreateItemMapFormType[]>;
}

export const ImportResult = ({ importResultsForm, setImportResultsForm }: ImportResultProps) => {
  const {
    itemNoList,
    displayList,
    isSearching,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
  } = useItemSearch();

  const handleOnCheckAll = (checked: boolean) => {
    const updatedResults = importResultsForm.map((item) => ({
      ...item,
      isTarget: checked,
    }));
    setImportResultsForm(updatedResults);
  };

  const handleOnSwitchAll = (checked: boolean) => {
    const updatedResults = importResultsForm.map((item) => ({
      ...item,
      syncStockFlag: checked,
    }));
    setImportResultsForm(updatedResults);
  };

  const handleItemSelectByCode = (index: number, itemNo: string) => {
    if (!itemNo) {
      const updatedResults = [...importResultsForm];
      updatedResults[index].itemNo = '';
      updatedResults[index].itemName = '';
      updatedResults[index].isMasterExist = false;
      setImportResultsForm(updatedResults);
      return;
    }
    const selectedItem = itemNoList.find((item) => item.code === itemNo);
    if (selectedItem) {
      const updatedResults = [...importResultsForm];
      updatedResults[index].itemNo = selectedItem.code || '';
      updatedResults[index].itemName = selectedItem.name || '';
      updatedResults[index].isMasterExist = true;
      setImportResultsForm(updatedResults);
    }
  };

  const handleItemSelectByName = (index: number, code: string) => {
    if (!code) {
      const updatedResults = [...importResultsForm];
      updatedResults[index].itemNo = '';
      updatedResults[index].itemName = '';
      updatedResults[index].isMasterExist = false;
      setImportResultsForm(updatedResults);
      return;
    }
    const selectedItem = itemNoList.find((item) => item.code === code);
    if (selectedItem) {
      const updatedResults = [...importResultsForm];
      updatedResults[index].itemNo = selectedItem.code || '';
      updatedResults[index].itemName = selectedItem.name || '';
      updatedResults[index].isMasterExist = true;
      setImportResultsForm(updatedResults);
    }
  };

  return (
    <div className="mt-6 space-y-6 max-md:mt-4 max-md:space-y-4">
      <div className="space-y-2">
        <div className="flex flex-col max-md:gap-2 md:flex-row md:items-center gap-x-4">
          <h3 className="text-lg font-semibold text-gray-800">Import Results</h3>
          <Badge
            variant="default"
            className="text-sm px-3 py-2.5 border-none rounded-full bg-green-500 text-white"
          >
            {importResultsForm.length}
          </Badge>
        </div>
        <p className="text-sm text-gray-600">
          Select the items to import and click the Register button to finish
        </p>
      </div>
      <div className="bg-gray-100 p-6 max-md:p-3 rounded-lg">
        <div className="flex flex-col max-md:items-start max-md:gap-3 md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3">
            <Checkbox
              id="checkAll-checkbox"
              className="ml-0 max-md:ml-0 md:ml-4 bg-white"
              checked={importResultsForm.every((item) => item.isTarget)}
              onCheckedChange={(checked) => {
                handleOnCheckAll(!!checked);
              }}
            />
            <Label htmlFor="checkAll-checkbox" className="text-base">
              Select All
            </Label>
          </div>
          <Separator orientation="vertical" className="h-6 bg-gray-300 max-md:hidden md:block" />
          <Separator
            orientation="horizontal"
            className="max-md:block md:hidden w-full bg-gray-300"
          />
          <div className="flex items-center justify-start gap-3 max-md:w-full">
            <Switch
              id="allSyncStockFlag"
              name="allSyncStockFlag"
              checked={importResultsForm.every((item) => item.syncStockFlag)}
              onCheckedChange={(checked) => handleOnSwitchAll(checked)}
            />
            <Label htmlFor="allSyncStockFlag" className="text-base">
              Sync All Inventory
            </Label>
          </div>
        </div>
        <div className="mt-6 max-md:mt-4">
          {importResultsForm.map((item, index) => {
            const scItem = itemNoList.find((i) => i.code === item.itemNo);
            return (
              <div
                key={`${item.itemNo}-${index}`}
                className="mt-4 max-md:mt-3 p-4 max-md:p-3 bg-white border border-gray-200 rounded-lg"
              >
                <div className="flex flex-col max-md:gap-3 md:flex-row md:items-center gap-4">
                  {}
                  <div className="max-md:flex max-md:items-center max-md:gap-2">
                    <Checkbox
                      id={`item-checkbox-${index}`}
                      checked={item.isTarget || false}
                      onCheckedChange={() => {
                        const newResults = [...importResultsForm];
                        newResults[index].isTarget = !newResults[index].isTarget;
                        setImportResultsForm(newResults);
                      }}
                    />
                  </div>

                  {}
                  <div className="flex-1">
                    {item.isItemMapExist && (
                      <div className="flex-1 mb-4">
                        <InlineNotification
                          variant="warning"
                          title={t('item.map-create:importResult.alreadyRegistered.title')}
                          message=""
                          className="mt-2"
                        />
                      </div>
                    )}
                    {!item.isMasterExist && (
                      <div className="flex-1 mb-4">
                        <InlineNotification
                          variant="negative"
                          title={t('item.map-create:importResult.notExistInMaster.title')}
                          message=""
                          className="mt-2"
                        />
                      </div>
                    )}
                    {}
                    <div className="flex flex-col max-md:gap-2 md:flex-row md:items-end gap-3 mb-4 max-md:mb-3">
                      <div className="flex-1 max-md:w-full min-w-0">
                        <Label htmlFor="ecItemNo" className="text-base">
                          Item Code (EC side)
                        </Label>
                        <Input
                          id="ecItemNo"
                          type="text"
                          disabled
                          value={item.ecItemNo || ''}
                          placeholder={'Enter code'}
                          className="w-full bg-gray-200"
                        />
                      </div>
                      <div className="pb-2 max-md:flex max-md:justify-center max-md:py-1">
                        <ArrowCrossIcon className="max-md:rotate-90" />
                      </div>
                      <div className="flex-1 max-md:w-full min-w-0">
                        <Label htmlFor="scItemNo" className="text-base">
                          <Badge size="sm" className="mr-1.5">
                            {t('common:required')}
                          </Badge>
                          Item Code (SC side)
                        </Label>
                        <ComboboxWithResolvedValue
                          placeholder="Select item code"
                          value={item.itemNo || ''}
                          onValueChange={(value) => {
                            handleItemSelectByCode(index, value);
                          }}
                          options={displayList.map((item) => ({
                            value: item.code || '',
                            label: StringUtil.truncateText(item.code, 30),
                          }))}
                          onSearchChange={handleItemNoSearchChange}
                          isLoading={isSearching}
                          className="w-full"
                          emptyMessage="No matching Items"
                          fallbackLabel={item.itemNo}
                        />
                      </div>
                    </div>

                    {}
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-4">
                      <div className="w-full min-w-0">
                        <Label htmlFor="ecItemSKUNo" className="text-base">
                          Item Management ID (EC)
                        </Label>
                        <Input
                          id="ecItemSKUNo"
                          type="text"
                          disabled
                          value={item.ecItemSKUNo || ''}
                          placeholder={''}
                          className="w-full bg-gray-200"
                        />
                      </div>
                      <div className="w-full min-w-0">
                        <Label htmlFor="itemName" className="text-base">
                          Item Name
                        </Label>
                        <ComboboxWithResolvedValue
                          placeholder="Select Item Name"
                          value={item.itemNo || ''}
                          onValueChange={(code) => {
                            handleItemSelectByName(index, code);
                          }}
                          options={displayList
                            .filter((item) => !!item.code && !!item.name)
                            .map((item) => ({
                              value: item.code,
                              label: StringUtil.truncateText(item.name, 30),
                            }))}
                          onSearchChange={handleItemNameSearchChange}
                          isLoading={isSearching}
                          className="w-full"
                          emptyMessage="No matching Items"
                          fallbackLabel={item.itemName}
                        />
                      </div>
                    </div>

                    {}
                    <div className="mt-4 flex items-center gap-2 max-md:mt-3">
                      <Switch
                        id={`syncStockFlag-${index}`}
                        className="cursor-pointer"
                        checked={item.syncStockFlag || false}
                        onCheckedChange={(checked) => {
                          const updatedResults = [...importResultsForm];
                          updatedResults[index].syncStockFlag = checked;
                          setImportResultsForm(updatedResults);
                        }}
                      />
                      <Label htmlFor={`syncStockFlag-${index}`} className="text-base">
                        Inventory Sync
                      </Label>
                    </div>
                  </div>

                  {}
                  <div className="max-md:mt-2 max-md:w-full max-md:border-t max-md:border-gray-200 max-md:pt-3 md:border-0 flex flex-col max-md:items-start md:items-center justify-center">
                    <Label className="text-base mb-2">Item Image</Label>
                    <ItemThumbnail
                      salesPageURL={scItem?.salesPageURL ?? undefined}
                      itemTypeCode={undefined}
                      displayItemName={scItem?.name ?? item.itemNo ?? ''}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
