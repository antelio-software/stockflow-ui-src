import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Switch,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { useItemTypeCodes } from '../../../../shared/systemMasters/hooks';
import type { SearchItemsConditionFormType } from '../../form';

interface SearchItemFormProps {
  searchCondition: SearchItemsConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchItemsConditionFormType>>;
  onSearch: (condition: SearchItemsConditionFormType) => void;
}

const SearchItemForm: React.FC<SearchItemFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { itemTypeCodes, isItemTypeCodesLoading } = useItemTypeCodes();

  const { handleInputChange, handleSelectChange, handleBooleanChange } =
    useSearchFieldHandlers<SearchItemsConditionFormType>(setSearchCondition);

  const handleSearch = useSearchSubmit<SearchItemsConditionFormType>({
    routePath: PageDef[PageEnum.ITEMS].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.items.all()],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('item.list:searchForm.accordionTitle')}
      accordionItemValue="item-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow className="my-4 max-md:my-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.list:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="item.list:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white"
            placeholder={t('item.list:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.list:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="item.list:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white"
            placeholder={t('item.list:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="flex" className="max-md:w-full">
          <Label htmlFor="itemName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.list:searchForm.itemName.label')}
              <HintTooltipAuto i18nKey="item.list:searchForm.itemName.label" />
            </span>
          </Label>
          <Input
            id="itemName"
            className="bg-white"
            placeholder={t('item.list:searchForm.itemName.placeholder')}
            name="itemName"
            value={searchCondition.itemName ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow className="mt-4 max-md:mt-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemTypeCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.list:searchForm.itemTypeCode.label')}
              <HintTooltipAuto i18nKey="item.list:searchForm.itemTypeCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.itemTypeCode ?? ''}
            onValueChange={(value) => handleSelectChange('itemTypeCode', value)}
            disabled={isItemTypeCodesLoading}
          >
            <SelectTrigger
              id="itemTypeCode"
              className="bg-white w-full"
              clearable
              onClear={() => handleSelectChange('itemTypeCode', '')}
              value={searchCondition.itemTypeCode}
            >
              <SelectValue placeholder={t('item.list:searchForm.itemTypeCode.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {itemTypeCodes.map((itemType) => (
                <SelectItem key={itemType.code} value={itemType.code}>
                  {itemType.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
        <SearchFormFieldGroup
          size="quarter"
          className="mt-7 max-md:mt-0 flex items-center space-x-2 max-md:w-full"
        >
          <Switch
            onCheckedChange={(checked) => handleBooleanChange('setItemFlag', checked)}
            checked={Boolean(searchCondition.setItemFlag)}
            id="setItemFlag-switch"
          />
          <Label htmlFor="setItemFlag-switch" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.list:searchForm.setItemFlag.label')}
              <HintTooltipAuto i18nKey="item.list:searchForm.setItemFlag.label" />
            </span>
          </Label>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button variant="default" size="lg" className="w-1/8 max-md:w-full" onClick={handleSearch}>
          {t('item.list:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchItemForm;
