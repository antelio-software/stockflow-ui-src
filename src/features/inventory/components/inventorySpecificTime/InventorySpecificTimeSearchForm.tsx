import {
  Button,
  Checkbox,
  DatePicker,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  WarningFilledIcon,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useState } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { useItemTypeCodes, useSiteCodes } from '../../../../shared/systemMasters/hooks';
import { DateUtil } from '../../../../utils/dateUtil';
import type { SearchInventoriesHistoryConditionFormType } from '../../form';

interface InventorySpecificTimeSearchFormProps {
  searchCondition: SearchInventoriesHistoryConditionFormType;
  setSearchCondition: React.Dispatch<
    React.SetStateAction<SearchInventoriesHistoryConditionFormType>
  >;
  onSearch: (condition: SearchInventoriesHistoryConditionFormType) => void;
}

export const InventorySpecificTimeSearchForm: React.FC<InventorySpecificTimeSearchFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { siteCodes, isSiteCodesLoading } = useSiteCodes();
  const { itemTypeCodes, isItemTypeCodesLoading } = useItemTypeCodes();

  const { handleInputChange, handleSelectChange, handleBooleanChange, handleDateChange } =
    useSearchFieldHandlers<SearchInventoriesHistoryConditionFormType>(setSearchCondition);

  const submitSearch = useSearchSubmit<SearchInventoriesHistoryConditionFormType>({
    routePath: PageDef[PageEnum.INVENTORY_SPECIFIC_TIME].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.inventorySpecificTime.all()],
    onAfterSubmit: onSearch,
  });

  const MAX_PAST_DAYS = 180;
  const [dateErrorDialog, setDateErrorDialog] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });

  const handleSearch = () => {
    const error = DateUtil.validateDateTargetRange(searchCondition.dateTarget, MAX_PAST_DAYS);
    if (error === 'future') {
      toast.error(t('inventory.specific-time:searchForm.dateTarget.validation.future'));
      return;
    }
    if (error === 'tooOld') {
      toast.error(t('inventory.specific-time:searchForm.dateTarget.validation.tooOld'));
      return;
    }
    submitSearch();
  };

  const onDateChange = (name: keyof SearchInventoriesHistoryConditionFormType, date?: Date) => {
    if (name !== 'dateTarget') {
      handleDateChange(name, DateUtil.formatDateToYYYYMMDD(date));
      return;
    }
    const dateString = DateUtil.formatDateToYYYYMMDD(date);
    if (!dateString) {
      handleDateChange(name, undefined);
      return;
    }
    const error = DateUtil.validateDateTargetRange(dateString, MAX_PAST_DAYS);
    if (error === 'future') {
      setDateErrorDialog({
        open: true,
        message: t('inventory.specific-time:searchForm.dateTarget.validation.future'),
      });
      return;
    }
    if (error === 'tooOld') {
      setDateErrorDialog({
        open: true,
        message: t('inventory.specific-time:searchForm.dateTarget.validation.tooOld'),
      });
      return;
    }
    handleDateChange(name, dateString);
  };

  return (
    <SearchFormAccordion
      title={t('inventory.specific-time:searchForm.accordionTitle')}
      accordionItemValue="inventory-specific-time-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow className="my-4 max-md:my-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="dateTarget" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.specific-time:searchForm.dateTarget.label')}
              <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.dateTarget.label" />
            </span>
          </Label>
          <DatePicker
            id="dateTarget"
            className="bg-white w-full"
            placeholder={t('inventory.specific-time:searchForm.dateTarget.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateTarget)}
            onDateChange={(value) => onDateChange('dateTarget', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="siteCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.specific-time:searchForm.siteCode.label')}
              <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.siteCode.label" />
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
              <SelectValue
                placeholder={t('inventory.specific-time:searchForm.siteCode.placeholder')}
              />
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

      <SearchFormRow className="mt-4 max-md:mt-2 max-md:flex-col max-md:gap-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.specific-time:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white"
            placeholder={t('inventory.specific-time:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.specific-time:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white"
            placeholder={t('inventory.specific-time:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="flex" className="max-md:w-full">
          <Label htmlFor="itemName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.specific-time:searchForm.itemName.label')}
              <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.itemName.label" />
            </span>
          </Label>
          <Input
            id="itemName"
            className="bg-white"
            placeholder={t('inventory.specific-time:searchForm.itemName.placeholder')}
            name="itemName"
            value={searchCondition.itemName ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
          <Label htmlFor="itemTypeCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('inventory.specific-time:searchForm.itemTypeCode.label')}
              <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.itemTypeCode.label" />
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
              <SelectValue
                placeholder={t('inventory.specific-time:searchForm.itemTypeCode.placeholder')}
              />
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
      <SearchFormRow className="mt-4 max-md:mt-2">
        <SearchFormFieldGroup size="quarter" className="max-md:w-full">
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
                {t('inventory.specific-time:searchForm.showQtyZeroFlag.label')}
                <HintTooltipAuto i18nKey="inventory.specific-time:searchForm.showQtyZeroFlag.label" />
              </span>
            </Label>
          </div>
        </SearchFormFieldGroup>
      </SearchFormRow>

      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button variant="default" size="lg" className="w-1/8 max-md:w-full" onClick={handleSearch}>
          {t('inventory.specific-time:searchForm.button')}
        </Button>
      </div>

      <Dialog
        open={dateErrorDialog.open}
        onOpenChange={(open) => setDateErrorDialog((prev) => ({ ...prev, open }))}
      >
        <DialogContent
          className="w-100 flex flex-col items-center justify-center text-center"
          showCloseButton={false}
        >
          <div className="flex justify-center mb-4">
            <WarningFilledIcon className="w-12 h-12 text-yellow-500" />
          </div>
          <DialogHeader>
            <DialogTitle>
              {t('inventory.specific-time:searchForm.dateTarget.validation.dialogTitle')}
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="my-2 px-4 md:px-16">
            {dateErrorDialog.message}
          </DialogDescription>
          <Button
            onClick={() => setDateErrorDialog({ open: false, message: '' })}
            variant="outline"
            className="w-20 mt-4"
          >
            {t('inventory.specific-time:searchForm.dateTarget.validation.dialogClose')}
          </Button>
        </DialogContent>
      </Dialog>
    </SearchFormAccordion>
  );
};
