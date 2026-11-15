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
} from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useMemo } from 'react';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { queryKeys } from '../../../../shared/constants/queryKeys';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import { useSearchFieldHandlers } from '../../../../shared/hooks/useSearchFieldHandlers';
import { useSearchSubmit } from '../../../../shared/hooks/useSearchSubmit';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../shared/parts/SearchFormRow';
import { usePaymentMethods } from '../../../../shared/systemMasters/hooks';
import { DateUtil } from '../../../../utils/dateUtil';
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import type { InternalGetTransporterResponseDto } from '../../../settings/transporters/dto';
import { useTransportersAllQuery } from '../../../settings/transporters/hooks';
import type { SearchShippedOrdersFormType } from './types';

interface SearchShippedOrderFormProps {
  searchCondition: SearchShippedOrdersFormType;
  setSearchCondition: Dispatch<SetStateAction<SearchShippedOrdersFormType>>;
  onSearch: (condition: SearchShippedOrdersFormType) => void;
}

const SearchShippedOrderForm: FC<SearchShippedOrderFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const { shops } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  const { paymentMethods } = usePaymentMethods();

  const { data: transporterData } = useTransportersAllQuery();
  const transporters = transporterData ?? [];

  const { handleInputChange, handleSelectChange } =
    useSearchFieldHandlers<SearchShippedOrdersFormType>(setSearchCondition);

  const handleDateChange = (name: 'dateShipFrom' | 'dateShipTo', date?: Date) => {
    setSearchCondition((prev) => ({
      ...prev,
      [name]: DateUtil.formatDateToYYYYMMDD(date),
    }));
  };

  const handlePaymentMethodChange = (value: string | undefined) => {
    setSearchCondition((prev) => ({
      ...prev,
      paymentMethodCode: value,
    }));
  };

  const submitCondition = useMemo(
    () => ({
      ...searchCondition,
      limit: searchCondition.limit ?? DEFAULT_LIMIT,
      offset: DEFAULT_OFFSET,
    }),
    [searchCondition],
  );

  const submitSearch = useSearchSubmit<SearchShippedOrdersFormType>({
    routePath: PageDef[PageEnum.ORDER_SHIPPED_LIST].path,
    condition: submitCondition,
    invalidateQueries: () => [queryKeys.orders.shipped.all()],
    onAfterSubmit: onSearch,
  });

  const safeTransporters: InternalGetTransporterResponseDto[] = transporters;

  return (
    <SearchFormAccordion
      title={t('order.shipped-list:searchForm.title')}
      accordionItemValue="shipped-order-search-form"
      bodyClassName="space-y-0"
    >
      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="shipId" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.shipId.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.shipId.label" />
            </span>
          </Label>
          <Input
            id="shipId"
            name="shipId"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.shipId.placeholder')}
            value={searchCondition.shipId ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="transInvNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.transInvNo.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.transInvNo.label" />
            </span>
          </Label>
          <Input
            id="transInvNo"
            name="transInvNo"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.transInvNo.placeholder')}
            value={searchCondition.transInvNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="orderNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.orderNo.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.orderNo.label" />
            </span>
          </Label>
          <Input
            id="orderNo"
            name="orderNo"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.orderNo.placeholder')}
            value={searchCondition.orderNo ?? ''}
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
        <SearchFormFieldGroup columnSpan={1} className="md:col-span-2 w-full">
          <Label htmlFor="custShopCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.custShopCode.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.custShopCode.label" />
            </span>
          </Label>
          <Combobox
            id="custShopCode"
            className="bg-white !w-full !max-w-full"
            options={shopComboboxOptions}
            value={searchCondition.custShopCode ?? ''}
            onValueChange={(value) => handleSelectChange('custShopCode', value)}
            placeholder={t('order.shipped-list:searchForm.custShopCode.placeholder')}
            searchPlaceholder={t('order.shipped-list:searchForm.custShopCode.placeholder')}
            emptyMessage={t('common:shopCombobox.emptyMessage')}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="mallOrderNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.mallOrderNo.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.mallOrderNo.label" />
            </span>
          </Label>
          <Input
            id="mallOrderNo"
            name="mallOrderNo"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.mallOrderNo.placeholder')}
            value={searchCondition.mallOrderNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="paymentMethodCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.paymentMethodCode.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.paymentMethodCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.paymentMethodCode ?? ''}
            onValueChange={(value) => handlePaymentMethodChange(value === '' ? undefined : value)}
          >
            <SelectTrigger
              id="paymentMethodCode"
              className="bg-white !w-full !max-w-full"
              clearable
              value={searchCondition.paymentMethodCode}
              onClear={() => handlePaymentMethodChange(undefined)}
            >
              <SelectValue
                placeholder={t('order.shipped-list:searchForm.paymentMethodCode.placeholder')}
              />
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
      </SearchFormRow>

      <SearchFormRow
        variant="grid"
        columns={1}
        gap="gap-2"
        className="my-2 md:my-4 md:grid-cols-4 md:gap-6"
      >
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="shippingName" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.shippingName.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.shippingName.label" />
            </span>
          </Label>
          <Input
            id="shippingName"
            name="shippingName"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.shippingName.placeholder')}
            value={searchCondition.shippingName ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="transporterCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.transporterCode.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.transporterCode.label" />
            </span>
          </Label>
          <Select
            value={searchCondition.transporterCode ?? ''}
            onValueChange={(value) => handleSelectChange('transporterCode', value)}
          >
            <SelectTrigger
              id="transporterCode"
              className="bg-white !w-full !max-w-full"
              clearable
              value={searchCondition.transporterCode}
              onClear={() => handleSelectChange('transporterCode', '')}
            >
              <SelectValue
                placeholder={t('order.shipped-list:searchForm.transporterCode.placeholder')}
              />
            </SelectTrigger>
            <SelectContent>
              {safeTransporters.map((transporter) => (
                <SelectItem key={transporter.code} value={transporter.code}>
                  {transporter.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="itemNo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.itemNo.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.itemNo.label" />
            </span>
          </Label>
          <Input
            id="itemNo"
            name="itemNo"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.itemNo.placeholder')}
            value={searchCondition.itemNo ?? ''}
            onChange={handleInputChange}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="gtinCode" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.gtinCode.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.gtinCode.label" />
            </span>
          </Label>
          <Input
            id="gtinCode"
            name="gtinCode"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.gtinCode.placeholder')}
            value={searchCondition.gtinCode ?? ''}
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
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="dateShipFrom" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.dateShipFrom.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.dateShipFrom.label" />
            </span>
          </Label>
          <DatePicker
            id="dateShipFrom"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.dateShipFrom.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateShipFrom)}
            onDateChange={(value) => handleDateChange('dateShipFrom', value)}
          />
        </SearchFormFieldGroup>
        <SearchFormFieldGroup columnSpan={1} className="w-full">
          <Label htmlFor="dateShipTo" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('order.shipped-list:searchForm.dateShipTo.label')}
              <HintTooltipAuto i18nKey="order.shipped-list:searchForm.dateShipTo.label" />
            </span>
          </Label>
          <DatePicker
            id="dateShipTo"
            className="bg-white !w-full !max-w-full"
            placeholder={t('order.shipped-list:searchForm.dateShipTo.placeholder')}
            date={DateUtil.parseYYYYMMDDToDate(searchCondition.dateShipTo)}
            onDateChange={(value) => handleDateChange('dateShipTo', value)}
          />
        </SearchFormFieldGroup>
      </SearchFormRow>

      <Separator className="mt-8 max-md:mt-6" />

      <div className="flex items-center justify-center my-4 max-md:my-3">
        <Button
          variant="default"
          size="lg"
          className="min-w-48 max-md:w-full"
          onClick={submitSearch}
        >
          {t('order.shipped-list:searchForm.submit')}
        </Button>
      </div>
    </SearchFormAccordion>
  );
};

export default SearchShippedOrderForm;
