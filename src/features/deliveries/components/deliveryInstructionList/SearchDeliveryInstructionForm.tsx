import {
  Button,
  Combobox,
  DatePicker,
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
import type { Dispatch, FC, SetStateAction } from 'react';
import { useMemo } from 'react';
import { ORDER_STATE_CODE_FOR_SEARCH } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { DateUtil } from '../../../../utils/dateUtil';
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import { useTransportersBtoBQuery } from '../../../settings/transporters/hooks';
import type { DeliveryInstructionStatus } from '../../dtos/delivery-instruction-dto';
import type { SearchDeliveryInstructionFormType } from './types';

interface SearchDeliveryInstructionFormProps {
  searchCondition: SearchDeliveryInstructionFormType;
  setSearchCondition: Dispatch<SetStateAction<SearchDeliveryInstructionFormType>>;
  onSearch: (condition: SearchDeliveryInstructionFormType) => void;
}

const deliveryStatusOptions: DeliveryInstructionStatus[] = [
  ORDER_STATE_CODE_FOR_SEARCH.WAIT_CONFIRM,
  ORDER_STATE_CODE_FOR_SEARCH.WAIT_PAYED,
  ORDER_STATE_CODE_FOR_SEARCH.WAIT_SHIP,
  ORDER_STATE_CODE_FOR_SEARCH.OPERATING_SHIP,
  ORDER_STATE_CODE_FOR_SEARCH.PENDING,
];

const SearchDeliveryInstructionForm: FC<SearchDeliveryInstructionFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { handleInputChange, handleSelectChange } =
    useSearchFieldHandlers<SearchDeliveryInstructionFormType>(setSearchCondition);

  const { shops } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  const { data: transporterData } = useTransportersBtoBQuery();
  const transporters = transporterData ?? [];

  const handleStatusChange = (value: string | undefined) => {
    setSearchCondition((prev) => ({
      ...prev,
      deliveryStatus: value ? (value as DeliveryInstructionStatus) : undefined,
    }));
  };

  const handleDateShipChange = (name: 'dateShipFrom' | 'dateShipTo', date?: Date) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: DateUtil.formatDateToYYYYMMDD(date),
    }));
  };

  const handleAddressErrorToggle = (value: boolean) => {
    setSearchCondition((prev) => ({
      ...prev,
      isOrderError: value,
    }));
  };

  const submitCondition = useMemo(
    () => ({
      ...searchCondition,
      offset: DEFAULT_OFFSET,
      limit: searchCondition.limit ?? DEFAULT_LIMIT,
      isOrderError: searchCondition.isOrderError ? true : undefined,
    }),
    [searchCondition],
  );

  const submitSearch = useSearchSubmit<SearchDeliveryInstructionFormType>({
    routePath: PageDef[PageEnum.DELIVERIES].path,
    condition: submitCondition,
    invalidateQueries: () => [queryKeys.deliveries.all()],
    onAfterSubmit: onSearch,
  });

  const statusSelectValue = searchCondition.deliveryStatus ?? '';

  return (
    <SearchFormAccordion
      title={t('delivery.list:searchForm.title')}
      accordionItemValue="delivery-instruction-search"
      bodyClassName="space-y-0"
    >
      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="orderNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.orderNo.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.orderNo.label" />
            </span>
          </Label>
          <Input
            id="orderNo"
            className="bg-white"
            placeholder={t('delivery.list:searchForm.orderNo.placeholder')}
            name="orderNo"
            value={searchCondition.orderNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="deliveryStatus" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.deliveryStatus.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.deliveryStatus.label" />
            </span>
          </Label>
          <Select
            value={statusSelectValue}
            onValueChange={(value) => handleStatusChange(value === '' ? undefined : value)}
          >
            <SelectTrigger
              id="deliveryStatus"
              className="bg-white w-full"
              clearable
              onClear={() => handleStatusChange(undefined)}
              value={statusSelectValue}
            >
              <SelectValue placeholder={t('delivery.list:searchForm.deliveryStatus.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {deliveryStatusOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`delivery.list:deliveryStatus.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={2} className="md:col-span-2">
          <Label htmlFor="custShopCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.custShopCode.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.custShopCode.label" />
            </span>
          </Label>
          <Combobox
            id="custShopCode"
            className="bg-white w-full"
            options={shopComboboxOptions}
            value={searchCondition.custShopCode ?? ''}
            onValueChange={(value) => handleSelectChange('custShopCode', value)}
            placeholder={t('delivery.list:searchForm.custShopCode.placeholder')}
            searchPlaceholder={t('delivery.list:searchForm.custShopCode.placeholder')}
            emptyMessage={t('common:shopCombobox.emptyMessage')}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={2} className="md:col-span-2">
          <Label htmlFor="shippingName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.shippingName.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.shippingName.label" />
            </span>
          </Label>
          <Input
            id="shippingName"
            className="bg-white"
            placeholder={t('delivery.list:searchForm.shippingName.placeholder')}
            name="shippingName"
            value={searchCondition.shippingName ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white"
            placeholder={t('delivery.list:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white"
            placeholder={t('delivery.list:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="transporterCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.transporterCode.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.transporterCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.transporterCode ?? ''}
            onValueChange={(value) => handleSelectChange('transporterCode', value)}
          >
            <SelectTrigger
              id="transporterCode"
              className="bg-white w-full"
              clearable
              onClear={() => handleSelectChange('transporterCode', '')}
              value={searchCondition.transporterCode}
            >
              <SelectValue
                placeholder={t('delivery.list:searchForm.transporterCode.placeholder')}
              />
            </SelectTrigger>
            <SelectContent>
              {transporters.map((transporter) => (
                <SelectItem key={transporter.code} value={transporter.code}>
                  {transporter.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateShipFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.dateShipFrom.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.dateShipFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateShipFrom"
            className="bg-white w-full"
            placeholder={t('delivery.list:searchForm.dateShipFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateShipFrom)}
            onDateChange={(value) => handleDateShipChange('dateShipFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateShipTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.dateShipTo.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.dateShipTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateShipTo"
            className="bg-white w-full"
            placeholder={t('delivery.list:searchForm.dateShipTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateShipTo)}
            onDateChange={(value) => handleDateShipChange('dateShipTo', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="mt-0 md:mt-7 flex items-center space-x-2">
          <Switch
            id="isOrderError"
            checked={Boolean(searchCondition.isOrderError)}
            onCheckedChange={handleAddressErrorToggle}
          />
          <Label htmlFor="isOrderError" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('delivery.list:searchForm.isOrderError.label')}
              <HintTooltipAuto i18nKey="delivery.list:searchForm.isOrderError.label" />
            </span>
          </Label>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button variant="default" size="lg" className="w-1/8 max-md:w-full" onClick={submitSearch}>
          {t('delivery.list:searchForm.submit')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchDeliveryInstructionForm;
