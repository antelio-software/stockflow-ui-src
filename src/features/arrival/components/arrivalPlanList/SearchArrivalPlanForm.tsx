import {
  Button,
  DatePicker,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { PO_STATE_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { DateUtil } from '../../../../utils/dateUtil';
import type { SearchArrivalPlansConditionFormType } from '../../form';

interface SearchArrivalPlanFormProps {
  searchCondition: SearchArrivalPlansConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchArrivalPlansConditionFormType>>;
  onSearch: (condition: SearchArrivalPlansConditionFormType) => void;
}

const SearchArrivalPlanForm: React.FC<SearchArrivalPlanFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { handleInputChange, handleSelectChange } =
    useSearchFieldHandlers<SearchArrivalPlansConditionFormType>(setSearchCondition);

  const handleDateChange = (
    name: keyof SearchArrivalPlansConditionFormType,
    date: Date | undefined,
  ) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: DateUtil.formatDateToYYYYMMDD(date),
    }));
  };

  const handleSearch = useSearchSubmit<SearchArrivalPlansConditionFormType>({
    routePath: PageDef[PageEnum.ARRIVALS_PLAN].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.arrival.plans(searchCondition)],
    onAfterSubmit: onSearch,
  });

  const statusOptions = [
    PO_STATE_CODE.AWAITING_ARRIVAL,
    PO_STATE_CODE.RECEIVED,
    PO_STATE_CODE.AWAITING_STORAGE,
  ];
  const statusSelectValue = searchCondition.poStateCode ?? '';

  return (
    <SearchFormAccordion
      title={t('arrival.plan:searchForm.accordionTitle')}
      accordionItemValue="arrival-plan-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow variant="grid" className="my-4 grid-cols-1 md:grid-cols-4">
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="itemPONo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.plan:searchForm.itemPONo.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.itemPONo.label" />
            </span>
          </Label>
          <Input
            id="itemPONo"
            className="bg-white"
            placeholder={t('arrival.plan:searchForm.itemPONo.placeholder')}
            name="itemPONo"
            value={searchCondition.itemPONo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateDelivPromiseFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.plan:searchForm.dateDelivPromiseFrom.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.dateDelivPromiseFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateDelivPromiseFrom"
            className="bg-white w-full"
            placeholder={t('arrival.plan:searchForm.dateDelivPromiseFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateDelivPromiseFrom)}
            onDateChange={(value) => handleDateChange('dateDelivPromiseFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateDelivPromiseTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.plan:searchForm.dateDelivPromiseTo.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.dateDelivPromiseTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateDelivPromiseTo"
            className="bg-white w-full"
            placeholder={t('arrival.plan:searchForm.dateDelivPromiseTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateDelivPromiseTo)}
            onDateChange={(value) => handleDateChange('dateDelivPromiseTo', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="poStateCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.plan:searchForm.status.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.status.label" />
            </span>
          </Label>
          <Select
            value={statusSelectValue}
            onValueChange={(value) => handleSelectChange('poStateCode', value)}
          >
            <SelectTrigger
              id="poStateCode"
              className="bg-white w-full"
              clearable
              onClear={() => handleSelectChange('poStateCode', '')}
              value={statusSelectValue}
            >
              <SelectValue placeholder={t('arrival.plan:searchForm.status.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value === PO_STATE_CODE.AWAITING_ARRIVAL &&
                    t('arrival.plan:table.status.awaitingArrival')}
                  {value === PO_STATE_CODE.RECEIVED && t('arrival.plan:table.status.received')}
                  {value === PO_STATE_CODE.AWAITING_STORAGE &&
                    t('arrival.plan:table.status.awaitingStorage')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
              {t('arrival.plan:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white w-full"
            placeholder={t('arrival.plan:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup className="w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.plan:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white w-full"
            placeholder={t('arrival.plan:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup className="w-full md:col-span-2">
          <Label htmlFor="itemName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('arrival.plan:searchForm.itemName.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.itemName.label" />
            </span>
          </Label>
          <Input
            id="itemName"
            className="bg-white w-full"
            placeholder={t('arrival.plan:searchForm.itemName.placeholder')}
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
              {t('arrival.plan:searchForm.packingID.label')}
              <HintTooltipAuto i18nKey="arrival.plan:searchForm.packingID.label" />
            </span>
          </Label>
          <Input
            id="packingID"
            className="bg-white"
            placeholder={t('arrival.plan:searchForm.packingID.placeholder')}
            name="packingID"
            value={searchCondition.packingID ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>
      <Separator className="mt-8" />

      <div className="flex items-center justify-center my-4">
        <Button variant="default" size="lg" className="w-1/8 max-sm:w-1/4" onClick={handleSearch}>
          {t('arrival.plan:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchArrivalPlanForm;
