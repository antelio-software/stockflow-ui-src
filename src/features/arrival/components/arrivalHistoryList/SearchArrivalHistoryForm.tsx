import {
  Button,
  DatePicker,
  Input,
  Label,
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
import { DateUtil } from '../../../../utils/dateUtil';
import type { SearchArrivalHistoryConditionFormType } from '../../form';

interface SearchArrivalHistoryFormProps {
  searchCondition: SearchArrivalHistoryConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchArrivalHistoryConditionFormType>>;
  onSearch: (condition: SearchArrivalHistoryConditionFormType) => void;
}

const SearchArrivalHistoryForm: React.FC<SearchArrivalHistoryFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { handleInputChange, handleBooleanChange } =
    useSearchFieldHandlers<SearchArrivalHistoryConditionFormType>(setSearchCondition);

  const handleDateChange = (
    name: keyof SearchArrivalHistoryConditionFormType,
    date: Date | undefined,
  ) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: DateUtil.formatDateToYYYYMMDD(date),
    }));
  };

  const handleSearch = useSearchSubmit<SearchArrivalHistoryConditionFormType>({
    routePath: PageDef[PageEnum.ARRIVALS_HISTORY].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.arrival.history(searchCondition)],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('arrival.history:searchForm.accordionTitle')}
      accordionItemValue="arrival-history-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow variant="grid" className="my-4 grid-cols-1 md:grid-cols-4">
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="itemPONo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.itemPONo.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.itemPONo.label" />
            </span>
          </Label>
          <Input
            id="itemPONo"
            className="bg-white"
            placeholder={t('arrival.history:searchForm.itemPONo.placeholder')}
            name="itemPONo"
            value={searchCondition.itemPONo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateDelivFinishFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.dateDelivFinishFrom.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.dateDelivFinishFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateDelivFinishFrom"
            className="bg-white w-full"
            placeholder={t('arrival.history:searchForm.dateDelivFinishFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateDelivFinishFrom)}
            onDateChange={(value) => handleDateChange('dateDelivFinishFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateDelivFinishTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.dateDelivFinishTo.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.dateDelivFinishTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateDelivFinishTo"
            className="bg-white w-full"
            placeholder={t('arrival.history:searchForm.dateDelivFinishTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateDelivFinishTo)}
            onDateChange={(value) => handleDateChange('dateDelivFinishTo', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="mt-2 flex items-center space-x-2 md:mt-7">
          <Switch
            id="showCancelPOFlag-switch"
            checked={Boolean(searchCondition.showCancelPOFlag)}
            onCheckedChange={(checked) => handleBooleanChange('showCancelPOFlag', checked)}
          />
          <Label htmlFor="showCancelPOFlag-switch" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.showCancelPOFlag.label')}
              <HintTooltipAuto
                i18nKey="arrival.history:searchForm.showCancelPOFlag.label"
                fallbackHintKey="searchForm.showCancelPOFlag"
              />
            </span>
          </Label>
        </SearchFormFieldGroup>
      </SearchFormRow>

      <SearchFormRow
        variant="grid"
        columns={1}
        className="my-2 gap-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup className="w-full">
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white"
            placeholder={t('arrival.history:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup className="w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white"
            placeholder={t('arrival.history:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup className="w-full md:col-span-2">
          <Label htmlFor="itemName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.itemName.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.itemName.label" />
            </span>
          </Label>
          <Input
            id="itemName"
            className="bg-white"
            placeholder={t('arrival.history:searchForm.itemName.placeholder')}
            name="itemName"
            value={searchCondition.itemName ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>

      <SearchFormRow variant="grid" className="my-4 grid-cols-1 md:grid-cols-4">
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="packingID" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.history:searchForm.packingID.label')}
              <HintTooltipAuto i18nKey="arrival.history:searchForm.packingID.label" />
            </span>
          </Label>
          <Input
            id="packingID"
            className="bg-white"
            placeholder={t('arrival.history:searchForm.packingID.placeholder')}
            name="packingID"
            value={searchCondition.packingID ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>

      <Separator className="mt-8" />

      <div className="flex items-center justify-center my-4">
        <Button variant="default" size="lg" className="w-1/8 max-sm:w-1/4" onClick={handleSearch}>
          {t('arrival.history:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchArrivalHistoryForm;
