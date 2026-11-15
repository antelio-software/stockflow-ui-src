import { Button, Input, Label } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import type { SearchOrderIncludingFormType } from './types';

interface SearchOrderIncludingFormProps {
  searchCondition: SearchOrderIncludingFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchOrderIncludingFormType>>;
  onSearch: (condition: SearchOrderIncludingFormType) => void;
}

const SearchOrderIncludingForm: React.FC<SearchOrderIncludingFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { handleInputChange } =
    useSearchFieldHandlers<SearchOrderIncludingFormType>(setSearchCondition);

  const handleSubmit = useSearchSubmit<SearchOrderIncludingFormType>({
    routePath: PageDef[PageEnum.ORDER_INCLUDING_CREATE].path,
    condition: searchCondition,
    invalidateQueries: (condition) => [queryKeys.orders.including.list(condition)],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('order.including-create:search.title')}
      accordionItemValue="including-registration-search"
    >
      <SearchFormRow variant="grid" columns={1} className="gap-6 py-4 max-lg:gap-4 lg:grid-cols-4">
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="shippingName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.including-create:search.shippingName.label')}
              <HintTooltipAuto i18nKey="order.including-create:search.shippingName.label" />
            </span>
          </Label>
          <Input
            id="shippingName"
            name="shippingName"
            className="mt-2 bg-white"
            placeholder={t('order.including-create:search.shippingName.placeholder')}
            value={searchCondition.shippingName || ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup
          columnSpan={1}
          className="flex items-end w-full max-lg:justify-center"
        >
          <Button onClick={handleSubmit}>
            {t('order.including-create:search.actions.submit')}
          </Button>
        </SearchFormFieldGroup>
      </SearchFormRow>
    </SearchFormAccordion>
  );
};

export default SearchOrderIncludingForm;
