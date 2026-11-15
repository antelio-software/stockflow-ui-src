import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  FileInput,
  HintTooltip,
  Input,
  Label,
  Separator,
} from '@acme/design-system';
import { t } from 'i18next';
import { useEffect, useState } from 'react';
import { type Control, Controller, useWatch } from 'react-hook-form';
import { ItemUpdateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { UpdateItemFormType } from '../../form';

interface ItemImageSectionProps {
  control: Control<UpdateItemFormType>;
}

const ItemImageSection: React.FC<ItemImageSectionProps> = ({ control }) => {
  const itemImageValue = useWatch({ control, name: 'itemImage' }) as File | undefined;
  const salesPageURLValue = useWatch({ control, name: 'salesPageURL' });
  const [itemImagePreviewUrl, setItemImagePreviewUrl] = useState<string | null>(null);
  const [salesPagePreviewUrl, setSalesPagePreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const isItemImageSelected = !!itemImageValue;
  const isSalesPageURLFilled = !!salesPageURLValue && salesPageURLValue.trim() !== '';

  // Watch for changes in itemImage and update preview URL
  useEffect(() => {
    if (itemImageValue instanceof File) {
      const url = URL.createObjectURL(itemImageValue);
      setItemImagePreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
    setItemImagePreviewUrl(null);
  }, [itemImageValue]);

  // Watch for changes in salesPageURL and update preview URL
  useEffect(() => {
    if (typeof salesPageURLValue === 'string' && salesPageURLValue.trim() !== '') {
      setSalesPagePreviewUrl(salesPageURLValue);
    } else {
      setSalesPagePreviewUrl(null);
    }
  }, [salesPageURLValue]);

  return (
    <AccordionItem value={ItemUpdateSectionId.ITEM_IMAGE_SECTION}>
      <AccordionTrigger iconPosition="end" size="lg" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('item.update:form.itemImageSection.title')}
          <HintTooltipAuto i18nKey="item.update:form.itemImageSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <Controller
          name="itemImage"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label htmlFor="itemImage" className="flex items-center gap-2 text-base">
                {t('item.update:form.itemImageSection.itemImage.label')}
                <HintTooltip
                  description={t('hint-tooltip:itemImage.description')}
                  linkLabel={t('hint-tooltip:itemImage.linkLabel')}
                  linkUrl={t('hint-tooltip:itemImage.linkUrl')}
                  linkTarget="_blank"
                />
              </Label>
              <FileInput
                aria-invalid={!!fieldState.error}
                placeholder={t('item.update:form.itemImageSection.itemImage.placeholder')}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  field.onChange(file || null);
                }}
                accept="image/png, image/jpg, image/jpeg"
                buttonText={t('item.update:form.itemImageSection.itemImage.buttonLabel')}
                disabled={isSalesPageURLFilled}
                className={isSalesPageURLFilled ? 'cursor-not-allowed' : ''}
              />
              {itemImagePreviewUrl && (
                <div className="mt-2 mb-2">
                  <img src={itemImagePreviewUrl} alt="PreviewImage" className="max-h-[400px]" />
                </div>
              )}
              {fieldState.error && (
                <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </>
          )}
        />
        <p className="text-gray-500 text-sm mt-2">
          {t('item.update:form.itemImageSection.itemImage.description.maxFileSize')}
        </p>
        <p className="text-gray-500 text-sm">
          {t('item.update:form.itemImageSection.itemImage.description.recommendedSize')}
        </p>

        <div className="mt-6">
          <Controller
            name="salesPageURL"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <>
                  <Label htmlFor="salesPageURL" className="flex items-center gap-2 text-base">
                    {t('item.update:form.itemImageSection.salesPageURL.label')}
                    <HintTooltip
                      description={t('hint-tooltip:salesPageURL.description')}
                      linkLabel={t('hint-tooltip:salesPageURL.linkLabel')}
                      linkUrl={t('hint-tooltip:salesPageURL.linkUrl')}
                      linkTarget="_blank"
                    />
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="salesPageURL"
                    placeholder={t('item.update:form.itemImageSection.salesPageURL.placeholder')}
                    value={field.value || ''}
                    onChange={field.onChange}
                    disabled={isItemImageSelected}
                    className={isItemImageSelected ? 'cursor-not-allowed' : ''}
                  />
                </>
                {salesPagePreviewUrl && (
                  <div className="mt-2 mb-2">
                    {imageError ? (
                      <span className="text-gray-500">
                        {t('item.update:form.itemImageSection.salesPageURL.error.noImage')}
                      </span>
                    ) : (
                      <img
                        src={salesPagePreviewUrl}
                        alt="PreviewImage"
                        className="max-h-[400px]"
                        onError={() => setImageError(true)}
                      />
                    )}
                  </div>
                )}
                {fieldState.error && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </>
            )}
          />
          <div className="mt-2">
            <p className="text-gray-500 text-sm">
              {t('item.update:form.itemImageSection.salesPageURL.description')}
            </p>
          </div>
        </div>

        <Separator className="mt-8" />
      </AccordionContent>
    </AccordionItem>
  );
};

export default ItemImageSection;
