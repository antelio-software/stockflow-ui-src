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
import type React from 'react';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { useEcOrderStateCodes, usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { DateUtil } from '../../../../utils/dateUtil';
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import { useTransportersBtoCQuery } from '../../../settings/transporters/hooks';
import type { SearchOrdersConditionFormType } from '../../form/order-create-form';

interface SearchOrderFormProps {
  searchCondition: SearchOrdersConditionFormType;
  setSearchCondition: React.Dispatch<React.SetStateAction<SearchOrdersConditionFormType>>;
  onSearch: (condition: SearchOrdersConditionFormType) => void;
}

const SearchOrderForm: React.FC<SearchOrderFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { shops } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  const { paymentMethods } = usePaymentMethods();
  const { ecOrderStateCodes } = useEcOrderStateCodes();
  const { data: transporters = [] } = useTransportersBtoCQuery();

  const { handleInputChange, handleSelectChange } =
    useSearchFieldHandlers<SearchOrdersConditionFormType>(setSearchCondition);

  const handleCheckChange = (name: keyof SearchOrdersConditionFormType, checked: boolean) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: checked ? checked : undefined,
    }));
  };

  const handleDateChange = (name: keyof SearchOrdersConditionFormType, date: Date | undefined) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: DateUtil.formatDateToYYYYMMDD(date),
    }));
  };

  const handleSearch = useSearchSubmit<SearchOrdersConditionFormType>({
    routePath: PageDef[PageEnum.ORDERS].path,
    condition: searchCondition,
    invalidateQueries: () => [queryKeys.orders.all()],
    onAfterSubmit: onSearch,
  });

  return (
    <SearchFormAccordion
      title={t('order.list:searchForm.accordionTitle')}
      accordionItemValue="order-search-form"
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
              {t('order.list:searchForm.orderNo.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.orderNo.label" />
            </span>
          </Label>
          <Input
            id="orderNo"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.orderNo.placeholder')}
            name="orderNo"
            value={searchCondition.orderNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="orderStateCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.orderStateCode.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.orderStateCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.orderStateCode ?? ''}
            onValueChange={(value) => handleSelectChange('orderStateCode', value)}
          >
            <SelectTrigger
              id="orderStateCode"
              className="bg-white w-full max-w-full"
              clearable
              onClear={() => handleSelectChange('orderStateCode', '')}
              value={searchCondition.orderStateCode}
            >
              <SelectValue placeholder={t('order.list:searchForm.orderStateCode.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {ecOrderStateCodes.map((state) => (
                <SelectItem key={state.code} value={state.code}>
                  {state.name}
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
        <SearchFormFieldGroup columnSpan={1} className="md:col-span-2">
          <Label htmlFor="custShopCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.custShopCode.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.custShopCode.label" />
            </span>
          </Label>
          <Combobox
            id="custShopCode"
            className="bg-white w-full max-w-full"
            options={shopComboboxOptions}
            value={searchCondition.custShopCode ?? ''}
            onValueChange={(value) => handleSelectChange('custShopCode', value)}
            placeholder={t('order.list:searchForm.custShopCode.placeholder')}
            searchPlaceholder={t('order.list:searchForm.custShopCode.placeholder')}
            emptyMessage={t('common:shopCombobox.emptyMessage')}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="mallOrderNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.mallOrderNo.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.mallOrderNo.label" />
            </span>
          </Label>
          <Input
            id="mallOrderNo"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.mallOrderNo.placeholder')}
            name="mallOrderNo"
            value={searchCondition.mallOrderNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="shippingName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.shippingName.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.shippingName.label" />
            </span>
          </Label>
          <Input
            id="shippingName"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.shippingName.placeholder')}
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
              {t('order.list:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.itemNo.placeholder')}
            name="itemNo"
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.gtinCode.placeholder')}
            name="gtinCode"
            value={searchCondition.gtinCode ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="paymentMethodCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.paymentMethodCode.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.paymentMethodCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.paymentMethodCode ?? ''}
            onValueChange={(value) => handleSelectChange('paymentMethodCode', value)}
          >
            <SelectTrigger
              id="paymentMethodCode"
              className="bg-white w-full max-w-full"
              clearable
              onClear={() => handleSelectChange('paymentMethodCode', '')}
              value={searchCondition.paymentMethodCode}
            >
              <SelectValue placeholder={t('order.list:searchForm.paymentMethodCode.placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {paymentMethods.map((paymentMethod) => (
                <SelectItem key={paymentMethod.code} value={paymentMethod.code}>
                  {paymentMethod.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="transporterCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.transporterCode.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.transporterCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.transporterCode ?? ''}
            onValueChange={(value) => handleSelectChange('transporterCode', value)}
          >
            <SelectTrigger
              id="transporterCode"
              className="bg-white w-full max-w-full"
              clearable
              onClear={() => handleSelectChange('transporterCode', '')}
              value={searchCondition.transporterCode}
            >
              <SelectValue placeholder={t('order.list:searchForm.transporterCode.placeholder')} />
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
          <Label htmlFor="dateOrderFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.dateOrderFrom.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.dateOrderFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateOrderFrom"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.dateOrderFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateOrderFrom)}
            onDateChange={(value) => handleDateChange('dateOrderFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1}>
          <Label htmlFor="dateOrderTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.dateOrderTo.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.dateOrderTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateOrderTo"
            className="bg-white w-full max-w-full"
            placeholder={t('order.list:searchForm.dateOrderTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateOrderTo)}
            onDateChange={(value) => handleDateChange('dateOrderTo', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="mt-0 md:mt-7 flex items-center space-x-2">
          <Switch
            onCheckedChange={(checked) => handleCheckChange('isOrderError', checked)}
            checked={Boolean(searchCondition.isOrderError)}
            id="isOrderError-switch"
          />
          <Label htmlFor="isOrderError-switch" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.list:searchForm.isOrderError.label')}
              <HintTooltipAuto i18nKey="order.list:searchForm.isOrderError.label" />
            </span>
          </Label>
        </SearchFormFieldGroup>
      </SearchFormRow>
      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button variant="default" size="lg" className="w-1/8 max-md:w-full" onClick={handleSearch}>
          {t('order.list:searchForm.button')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchOrderForm;
