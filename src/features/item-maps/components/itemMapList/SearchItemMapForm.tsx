import { Button, Combobox, Input, Label, Separator } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import type { SearchItemMapConditionFormType } from '../../form';

interface SearchItemMapFormProps {
  searchCondition: SearchItemMapConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchItemMapConditionFormType>>;
  onSearch: (condition: SearchItemMapConditionFormType) => void;
}

export const SearchItemMapForm: React.FC<SearchItemMapFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { shops } = useAllShops();

  const shopOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);

  const { handleInputChange, handleSelectChange } =
    useSearchFieldHandlers<SearchItemMapConditionFormType>(setSearchCondition);

  const handleSearch = useSearchSubmit<SearchItemMapConditionFormType>({
    routePath: PageDef[PageEnum.ITEM_MAP_LIST].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.itemMaps.all()],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('item.map-list:searchForm.accordionTitle')}
      accordionItemValue="item-map-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow className="mt-4 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="threeQuarter" className="max-md:w-full">
          <Label htmlFor="custShopCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.map-list:searchForm.custShopCode.label')}
              <HintTooltipAuto i18nKey="item.map-list:searchForm.custShopCode.label" />
            </span>
          </Label>
          <Combobox
            id="custShopCode"
            className="bg-white w-full"
            options={shopOptions}
            value={searchCondition.custShopCode ?? ''}
            onValueChange={(value) => handleSelectChange('custShopCode', value)}
            placeholder={t('item.map-list:searchForm.custShopCode.placeholder')}
            searchPlaceholder={t('item.map-list:searchForm.custShopCode.placeholder')}
            emptyMessage={t('common:shopCombobox.emptyMessage')}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow className="my-4 max-md:my-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="ecItemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.map-list:searchForm.ecItemNo.label')}
              <HintTooltipAuto i18nKey="item.map-list:searchForm.ecItemNo.label" />
            </span>
          </Label>
          <Input
            id="ecItemNo"
            className="bg-white"
            placeholder={t('item.map-list:searchForm.ecItemNo.placeholder')}
            name="ecItemNo"
            value={searchCondition.ecItemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.map-list:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="item.map-list:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white"
            placeholder={t('item.map-list:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('item.map-list:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="item.map-list:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white"
            placeholder={t('item.map-list:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>
      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button variant="default" size="lg" className="w-1/8 max-md:w-full" onClick={handleSearch}>
          {t('item.map-list:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};
