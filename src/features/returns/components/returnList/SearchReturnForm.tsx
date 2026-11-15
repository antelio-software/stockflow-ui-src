import {
  Button,
  DatePicker,
  Input,
  Label,
  Separator,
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
import { DateUtil } from '../../../../utils/dateUtil';
import type { SearchReturnsConditionFormType } from '../../form';

interface SearchReturnFormProps {
  searchCondition: SearchReturnsConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchReturnsConditionFormType>>;
  onSearch: (condition: SearchReturnsConditionFormType) => void;
}

const SearchReturnForm: React.FC<SearchReturnFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { handleInputChange } =
    useSearchFieldHandlers<SearchReturnsConditionFormType>(setSearchCondition);

  const handleDateChange = (name: keyof SearchReturnsConditionFormType, date?: Date) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: DateUtil.formatDateToYYYYMMDD(date),
    }));
  };

  const handleSearch = useSearchSubmit<SearchReturnsConditionFormType>({
    routePath: PageDef[PageEnum.RETURNS].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.returns.all()],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('return.list:searchForm.title')}
      accordionItemValue="return-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="returnNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('return.list:searchForm.returnNo.label')}
              <HintTooltipAuto
                i18nKey="return.list:searchForm.returnNo.label"
                fallbackHintKey="searchForm.returnNo"
              />
            </span>
          </Label>
          <Input
            id="returnNo"
            className="bg-white w-full max-w-full"
            placeholder={t('return.list:searchForm.returnNo.placeholder')}
            name="returnNo"
            value={searchCondition.returnNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="orderNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('return.list:searchForm.orderNo.label')}
              <HintTooltipAuto i18nKey="return.list:searchForm.orderNo.label" />
            </span>
          </Label>
          <Input
            id="orderNo"
            className="bg-white w-full max-w-full"
            placeholder={t('return.list:searchForm.orderNo.placeholder')}
            name="orderNo"
            value={searchCondition.orderNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="cashOnDeliveryTransInvNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('return.list:searchForm.cashOnDeliveryTransInvNo.label')}
              <HintTooltipAuto i18nKey="return.list:searchForm.cashOnDeliveryTransInvNo.label" />
            </span>
          </Label>
          <Input
            id="cashOnDeliveryTransInvNo"
            className="bg-white w-full max-w-full"
            placeholder={t('return.list:searchForm.cashOnDeliveryTransInvNo.placeholder')}
            name="cashOnDeliveryTransInvNo"
            value={searchCondition.cashOnDeliveryTransInvNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="returnReason" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('return.list:searchForm.returnReason.label')}
              <HintTooltipAuto i18nKey="return.list:searchForm.returnReason.label" />
            </span>
          </Label>
          <Input
            id="returnReason"
            className="bg-white w-full max-w-full"
            placeholder={t('return.list:searchForm.returnReason.placeholder')}
            name="returnReason"
            value={searchCondition.returnReason ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>

      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-3 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateReturnFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('return.list:searchForm.dateReturnFrom.label')}
              <HintTooltipAuto i18nKey="return.list:searchForm.dateReturnFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateReturnFrom"
            className="bg-white w-full max-w-full"
            placeholder={t('return.list:searchForm.dateReturnFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateReturnFrom)}
            onDateChange={(value) => handleDateChange('dateReturnFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateReturnTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('return.list:searchForm.dateReturnTo.label')}
              <HintTooltipAuto i18nKey="return.list:searchForm.dateReturnTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateReturnTo"
            className="bg-white w-full max-w-full"
            placeholder={t('return.list:searchForm.dateReturnTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateReturnTo)}
            onDateChange={(value) => handleDateChange('dateReturnTo', value)}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>

      <Separator className="mt-8" />
      <div className="flex items-center justify-center my-4">
        <Button variant="default" size="lg" className="w-32" onClick={handleSearch}>
          {t('return.list:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchReturnForm;
