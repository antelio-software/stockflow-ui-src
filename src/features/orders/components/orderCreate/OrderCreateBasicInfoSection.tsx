import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Combobox,
  DatePicker,
  Input,
  Label,
} from '@acme/design-system';
import { t } from 'i18next';
import { useMemo } from 'react';
import { Controller } from 'react-hook-form';

import { OrderCreateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { DateUtil } from '../../../../utils/dateUtil';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import type { BasicInfoSectionProps } from '../types';

const OrderBasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  control,
  shops,
  isLoading,
  isUpdate = false,
}) => {
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  return (
    <AccordionItem value={OrderCreateSectionId.BASIC_INFO}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('order.create:form.basicInfoSection.title')}
          <HintTooltipAuto i18nKey="order.create:form.basicInfoSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1 md:col-start-1">
            <Controller
              name="dateOrder"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="dateOrder" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('order.create:form.basicInfoSection.dateOrder.label')}
                  </Label>
                  {isUpdate ? (
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="dateOrder"
                      value={field.value}
                      disabled
                      className="bg-gray-50"
                    />
                  ) : (
                    <DatePicker
                      aria-invalid={!!fieldState.error}
                      id="dateOrder"
                      className="bg-white w-full"
                      placeholder={t('order.create:form.basicInfoSection.dateOrder.placeholder')}
                      date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                      onDateChange={(value) => {
                        const formatted = DateUtil.formatDateToYYYYMMDD(value);
                        field.onChange(formatted ?? '');
                      }}
                    />
                  )}
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          </div>
          <div className="md:col-span-1 md:col-start-2 md:col-end-2">
            <Controller
              name="orderNo"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col">
                  <Label htmlFor="orderNo" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t('order.create:form.basicInfoSection.orderNo.label')}
                      <HintTooltipAuto
                        i18nKey="order.create:form.basicInfoSection.orderNo.label"
                        fallbackHintKey="orderNo"
                      />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="orderNo"
                    placeholder={t('order.create:form.basicInfoSection.orderNo.placeholder')}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isUpdate}
                    className={isUpdate ? 'bg-gray-50' : ''}
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          </div>
          <div className="md:col-span-1 md:col-start-1 md:col-end-3">
            <Controller
              name="custShopCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col md:col-span-2">
                  <Label htmlFor="custShopCode" className="text-base">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      {t('order.create:form.basicInfoSection.custShopCode.label')}
                      <HintTooltipAuto
                        i18nKey="order.create:form.basicInfoSection.custShopCode.label"
                        fallbackHintKey="custShopCode"
                      />
                    </span>
                  </Label>
                  <Combobox
                    aria-invalid={!!fieldState.error}
                    id="custShopCode"
                    name="custShopCode"
                    className="bg-white w-full"
                    options={shopComboboxOptions}
                    value={field.value ?? ''}
                    onValueChange={field.onChange}
                    disabled={isLoading}
                    placeholder={t('order.create:form.basicInfoSection.custShopCode.placeholder')}
                    searchPlaceholder={t(
                      'order.create:form.basicInfoSection.custShopCode.placeholder',
                    )}
                    emptyMessage={t('common:shopCombobox.emptyMessage')}
                  />
                  {fieldState.error?.message && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </div>
              )}
            />
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default OrderBasicInfoSection;
