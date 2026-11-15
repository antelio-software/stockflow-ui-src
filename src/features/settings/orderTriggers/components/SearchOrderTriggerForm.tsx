import { Button, Combobox, Label } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { useAllShops } from '../../shops/hooks';
import { shopsToComboboxOptions } from '../../shops/shopComboboxOptions';
import type { SearchOrderTriggersConditionFormType } from '../form';

interface SearchOrderTriggerFormProps {
  searchCondition: SearchOrderTriggersConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchOrderTriggersConditionFormType>>;
  onSearch: (condition: SearchOrderTriggersConditionFormType) => void;
}

export const SearchOrderTriggerForm: React.FC<SearchOrderTriggerFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { shops } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);

  const { handleSelectChange } =
    useSearchFieldHandlers<SearchOrderTriggersConditionFormType>(setSearchCondition);

  const handleSearch = useSearchSubmit<SearchOrderTriggersConditionFormType>({
    routePath: PageDef[PageEnum.SETTINGS_ORDER_TRIGGERS].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.settings.orderTriggers.all()],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('setting.order-triggers:searchForm.accordionTitle')}
      accordionItemValue="order-trigger-search-form"
      bodyClassName="space-y-0"
      defaultExpanded={true}
    >
      <div>
        <Label htmlFor="custShopCode" className="text-base">
          <span className="inline-flex items-center gap-1">
            {t('setting.order-triggers:searchForm.custShopCode.label')}
            <HintTooltipAuto i18nKey="setting.order-triggers:searchForm.custShopCode.label" />
          </span>
        </Label>
      </div>
      <SearchFormRow
        className="items-center max-md:flex-col max-md:items-stretch max-md:gap-2"
        align="center"
      >
        <div className="w-1/2 max-md:w-full">
          <Combobox
            id="custShopCode"
            className="bg-white w-full"
            options={shopComboboxOptions}
            value={searchCondition.custShopCode ?? ''}
            onValueChange={(value) => handleSelectChange('custShopCode', value)}
            placeholder={t('setting.order-triggers:searchForm.custShopCode.placeholder')}
            searchPlaceholder={t('setting.order-triggers:searchForm.custShopCode.placeholder')}
            emptyMessage={t('common:shopCombobox.emptyMessage')}
          />
        </div>
        <Button variant="default" size="lg" className="max-md:w-full" onClick={handleSearch}>
          {t('setting.order-triggers:searchForm.button')}
        </Button>
      </SearchFormRow>
    </SearchFormAccordion>
  );
};
