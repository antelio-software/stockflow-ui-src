import {
  AccordionContent,
  AccordionItem,
  Badge,
  Combobox,
  DatePicker,
  HintTooltip,
  Label,
} from '@acme/design-system';
import { t } from 'i18next';
import type { FC } from 'react';
import { useMemo } from 'react';
import { Controller } from 'react-hook-form';

import type { DeliveryCreateSectionId } from '.';
import Loading from '../../../../shared/layout/components/Loading';
import { FormFieldError } from '../../../../shared/parts/FormFieldError';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { DateUtil } from '../../../../utils/dateUtil';
import { useAllShops } from '../../../settings/shops/hooks';
import { shopsToComboboxOptions } from '../../../settings/shops/shopComboboxOptions';
import type { SectionProps } from './types';

interface Props extends SectionProps {
  sectionId: DeliveryCreateSectionId;
}

const DeliveryCreateBasicInfoSection: FC<Props> = ({ control, sectionId }) => {
  const { shops, isLoading: isLoadingShops } = useAllShops();
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  return (
    <AccordionItem value={sectionId}>
      <AccordionContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-4">
          <Controller
            name="dateOrder"
            control={control}
            render={({ field, fieldState }) => (
              <div className="">
                <Label htmlFor="dateOrder" className="text-base">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <span className="inline-flex items-center gap-1">
                    {t('delivery.create:sections.basicInfo.dateOrder.label')}
                    <HintTooltipAuto
                      i18nKey="delivery.create:sections.basicInfo.dateOrder.label"
                      fallbackHintKey="dateOrder"
                    />
                  </span>
                </Label>
                <DatePicker
                  aria-invalid={!!fieldState.error}
                  id="dateOrder"
                  className="bg-white w-full"
                  placeholder={t('delivery.create:sections.basicInfo.dateOrder.placeholder')}
                  date={field.value ? DateUtil.parseYYYYMMDDToDate(field.value) : undefined}
                  onDateChange={(value) => {
                    field.onChange(DateUtil.formatDateToYYYYMMDD(value) ?? '');
                  }}
                />
                <FormFieldError message={fieldState.error?.message} />
              </div>
            )}
          />
          {isLoadingShops ? (
            <Loading />
          ) : (
            <Controller
              name="custShopCode"
              control={control}
              render={({ field, fieldState }) => (
                <div className="md:col-span-2 md:col-start-1">
                  <Label htmlFor="custShopCode" className="text-base flex items-center gap-1">
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('delivery.create:sections.basicInfo.shop.label')}
                    <HintTooltip
                      description={t('hint-tooltip:custShopCode.description')}
                      linkLabel={t('hint-tooltip:custShopCode.linkLabel')}
                      linkUrl={t('hint-tooltip:custShopCode.linkUrl')}
                      linkTarget="_blank"
                    />
                  </Label>
                  <Combobox
                    aria-invalid={!!fieldState.error}
                    id="custShopCode"
                    name="custShopCode"
                    className="bg-white w-full"
                    options={shopComboboxOptions}
                    value={field.value ?? ''}
                    onValueChange={field.onChange}
                    disabled={isLoadingShops}
                    placeholder={t('delivery.create:sections.basicInfo.shop.placeholder')}
                    searchPlaceholder={t('delivery.create:sections.basicInfo.shop.placeholder')}
                    emptyMessage={t('common:shopCombobox.emptyMessage')}
                  />
                  <FormFieldError message={fieldState.error?.message} />
                </div>
              )}
            />
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default DeliveryCreateBasicInfoSection;
