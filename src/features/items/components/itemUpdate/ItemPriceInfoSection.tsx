import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  HintTooltip,
  Input,
  Label,
  Separator,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller } from 'react-hook-form';
import { ItemUpdateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { UpdateItemFormType } from '../../form';

interface ItemPriceInfoSectionProps {
  control: Control<UpdateItemFormType>;
}

export const ItemPriceInfoSection: React.FC<ItemPriceInfoSectionProps> = ({ control }) => {
  return (
    <AccordionItem value={ItemUpdateSectionId.ITEM_PRICE_INFO_SECTION}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('item.update:form.itemPriceInfoSection.title')}
          <HintTooltipAuto i18nKey="item.update:form.itemPriceInfoSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="w-full space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="col-span-full md:col-span-3">
              <Controller
                name="unitRetailPrice"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="unitRetailPrice" className="flex items-center gap-2 text-base">
                      {t('item.update:form.itemPriceInfoSection.unitRetailPrice.label')}
                      <HintTooltip description={t('hint-tooltip:unitRetailPrice.description')} />
                    </Label>
                    <div className="relative group">
                      <Input
                        aria-invalid={!!fieldState.error}
                        startAdornment={'\u00A5'}
                        startAdornmentVariant="addon"
                        id="unitRetailPrice"
                        type="number"
                        placeholder={t(
                          'item.update:form.itemPriceInfoSection.unitRetailPrice.placeholder',
                        )}
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === '' ? undefined : Number.parseFloat(value));
                        }}
                        className="pl-12"
                      />
                    </div>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div className="col-span-full md:col-span-3">
              <Controller
                name="unitCostPrice"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="unitCostPrice" className="flex items-center gap-2 text-base">
                        {t('item.update:form.itemPriceInfoSection.unitCostPrice.label')}
                        <HintTooltip
                          description={t('hint-tooltip:unitCostPrice.description')}
                          linkLabel={t('hint-tooltip:unitCostPrice.linkLabel')}
                          linkUrl={t('hint-tooltip:unitCostPrice.linkUrl')}
                          linkTarget="_blank"
                        />
                      </Label>
                      <div className="relative group">
                        <Input
                          aria-invalid={!!fieldState.error}
                          startAdornment={'\u00A5'}
                          startAdornmentVariant="addon"
                          id="unitCostPrice"
                          type="number"
                          placeholder={t(
                            'item.update:form.itemPriceInfoSection.unitCostPrice.placeholder',
                          )}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pl-12"
                        />
                      </div>
                    </>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </div>
        <Separator className="mt-8" />
      </AccordionContent>
    </AccordionItem>
  );
};

export default ItemPriceInfoSection;
