import {
  Button,
  Checkbox,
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
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { useItemTypeCodes, useSiteCodes } from '../../../../shared/systemMasters/hooks';
import { DateUtil } from '../../../../utils/dateUtil';
import type { SearchInventoriesConditionFormType } from '../../form';

interface InventorySearchFormProps {
  searchCondition: SearchInventoriesConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchInventoriesConditionFormType>>;
  onSearch: (condition: SearchInventoriesConditionFormType) => void;
}

export const InventorySearchForm: React.FC<InventorySearchFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { itemTypeCodes, isItemTypeCodesLoading } = useItemTypeCodes();
  const { siteCodes, isSiteCodesLoading } = useSiteCodes();

  const { handleInputChange, handleSelectChange, handleBooleanChange, handleDateChange } =
    useSearchFieldHandlers<SearchInventoriesConditionFormType>(setSearchCondition);

  const handleSearch = useSearchSubmit<SearchInventoriesConditionFormType>({
    routePath: PageDef[PageEnum.INVENTORY].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.inventory.all()],
    onAfterSubmit: onSearch,
  });

  const onDateChange = (name: keyof SearchInventoriesConditionFormType, date?: Date) => {
    const formatted = DateUtil.formatDateToYYYYMMDD(date);
    handleDateChange(name, formatted);
  };

  return (
    <SearchFormAccordion
      title={t('inventory.list:searchForm.accordionTitle')}
      accordionItemValue="inventory-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow className="my-4 max-md:my-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white"
            placeholder={t('inventory.list:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white"
            placeholder={t('inventory.list:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="flex" className="max-md:w-full">
          <Label htmlFor="itemName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.itemName.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.itemName.label" />
            </span>
          </Label>
          <Input
            id="itemName"
            className="bg-white"
            placeholder={t('inventory.list:searchForm.itemName.placeholder')}
            name="itemName"
            value={searchCondition.itemName ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemTypeCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.itemTypeCode.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.itemTypeCode.label" />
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
              <SelectValue placeholder={t('inventory.list:searchForm.itemTypeCode.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {itemTypeCodes.map((item) => (
                <SelectItem key={item.code} value={item.code}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow className="my-4 max-md:my-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="dateShippingDeadlineFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.dateShippingDeadlineFrom.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.dateShippingDeadlineFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateShippingDeadlineFrom"
            className="bg-white w-full"
            placeholder={t('inventory.list:searchForm.dateShippingDeadlineFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateShippingDeadlineFrom)}
            onDateChange={(value) => onDateChange('dateShippingDeadlineFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="dateShippingDeadlineTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.dateShippingDeadlineTo.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.dateShippingDeadlineTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateShippingDeadlineTo"
            className="bg-white w-full"
            placeholder={t('inventory.list:searchForm.dateShippingDeadlineTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateShippingDeadlineTo)}
            onDateChange={(value) => onDateChange('dateShippingDeadlineTo', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="siteCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.list:searchForm.siteCode.label')}
              <HintTooltipAuto i18nKey="inventory.list:searchForm.siteCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.siteCode ?? ''}
            onValueChange={(value) => handleSelectChange('siteCode', value)}
            disabled={isSiteCodesLoading}
          >
            <SelectTrigger
              id="siteCode"
              className="bg-white w-full"
              clearable
              onClear={() => handleSelectChange('siteCode', '')}
              value={searchCondition.siteCode}
            >
              <SelectValue placeholder={t('inventory.list:searchForm.siteCode.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {siteCodes.map((site) => (
                <SelectItem key={site.code} value={site.code}>
                  {site.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow className="my-6 max-md:my-4">
        <SearchFormFieldGroup
          size="half"
          className="flex space-x-16 max-md:w-full max-md:flex-col max-md:items-start max-md:space-x-0 max-md:space-y-2"
        >
          <div className="flex items-center space-x-2">
            <Checkbox
              id="showArrivalFlag"
              className="bg-white"
              checked={Boolean(searchCondition.showArrivalFlag)}
              onCheckedChange={(checked) =>
                handleBooleanChange('showArrivalFlag', Boolean(checked))
              }
            />
            <Label htmlFor="showArrivalFlag" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('inventory.list:searchForm.showArrivalFlag.label')}
                <HintTooltipAuto i18nKey="inventory.list:searchForm.showArrivalFlag.label" />
              </span>
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="showQtyWaitAllocate"
              className="bg-white"
              checked={Boolean(searchCondition.showQtyWaitAllocate)}
              onCheckedChange={(checked) =>
                handleBooleanChange('showQtyWaitAllocate', Boolean(checked))
              }
            />
            <Label htmlFor="showQtyWaitAllocate" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('inventory.list:searchForm.showQtyWaitAllocate.label')}
                <HintTooltipAuto i18nKey="inventory.list:searchForm.showQtyWaitAllocate.label" />
              </span>
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="showQtyZeroFlag"
              className="bg-white"
              checked={Boolean(searchCondition.showQtyZeroFlag)}
              onCheckedChange={(checked) =>
                handleBooleanChange('showQtyZeroFlag', Boolean(checked))
              }
            />
            <Label htmlFor="showQtyZeroFlag" className="text-base">
              <span className="inline-flex items-center gap-1">
                {t('inventory.list:searchForm.showQtyZeroFlag.label')}
                <HintTooltipAuto i18nKey="inventory.list:searchForm.showQtyZeroFlag.label" />
              </span>
            </Label>
          </div>
        </SearchFormFieldGroup>
      </SearchFormRow>

      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button variant="default" size="lg" className="w-1/8 max-md:w-full" onClick={handleSearch}>
          {t('inventory.list:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};
