import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  HintTooltip,
  Input,
  Label,
  Separator,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller, useWatch } from 'react-hook-form';
import { ItemCreateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { CreateItemFormType } from '../../form';

interface ItemTransportSectionProps {
  control: Control<CreateItemFormType>;
}

export const ItemTransportSection: React.FC<ItemTransportSectionProps> = ({ control }) => {
  const setItemFlag = useWatch({ control, name: 'setItemFlag' });

  return (
    <AccordionItem value={ItemCreateSectionId.ITEM_TRANSPORT_SECTION}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('item.create:form.itemTransportSection.title')}
          <HintTooltipAuto i18nKey="item.create:form.itemTransportSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="w-full space-y-4">
          <div>
            <Controller
              name="shippingTagContentsName"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <>
                    <Label
                      htmlFor="shippingTagContentsName"
                      className="flex items-center gap-2 text-base"
                    >
                      <Badge size="sm">{t('common:required')}</Badge>
                      {t('item.create:form.itemTransportSection.shippingTagContentsName.label')}
                      <HintTooltip
                        description={t('hint-tooltip:shippingTagContentsName.description')}
                        linkLabel={t('hint-tooltip:shippingTagContentsName.linkLabel')}
                        linkUrl={t('hint-tooltip:shippingTagContentsName.linkUrl')}
                        linkTarget="_blank"
                      />
                    </Label>
                    <Textarea
                      aria-invalid={!!fieldState.error}
                      id="shippingTagContentsName"
                      rows={2}
                      placeholder={t(
                        'item.create:form.itemTransportSection.shippingTagContentsName.placeholder',
                      )}
                      value={field.value || ''}
                      onChange={field.onChange}
                    />
                  </>
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    {t('item.create:form.itemTransportSection.shippingTagContentsName.description')}
                  </p>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Controller
                name="sizeH"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="sizeH" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('item.create:form.itemTransportSection.sizeH.label')}
                          <HintTooltipAuto i18nKey="item.create:form.itemTransportSection.sizeH.label" />
                        </span>
                      </Label>
                      <div className="relative">
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="sizeH"
                          type="number"
                          disabled={setItemFlag}
                          placeholder={t('item.create:form.itemTransportSection.sizeH.placeholder')}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pr-8"
                        />
                        <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                          cm
                        </span>
                      </div>
                    </>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div>
              <Controller
                name="sizeW"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="sizeW" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('item.create:form.itemTransportSection.sizeW.label')}
                          <HintTooltipAuto i18nKey="item.create:form.itemTransportSection.sizeW.label" />
                        </span>
                      </Label>
                      <div className="relative">
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="sizeW"
                          type="number"
                          disabled={setItemFlag}
                          placeholder={t('item.create:form.itemTransportSection.sizeW.placeholder')}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pr-8"
                        />
                        <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                          cm
                        </span>
                      </div>
                    </>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div>
              <Controller
                name="sizeD"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="sizeD" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('item.create:form.itemTransportSection.sizeD.label')}
                          <HintTooltipAuto i18nKey="item.create:form.itemTransportSection.sizeD.label" />
                        </span>
                      </Label>
                      <div className="relative">
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="sizeD"
                          type="number"
                          disabled={setItemFlag}
                          placeholder={t('item.create:form.itemTransportSection.sizeD.placeholder')}
                          value={field.value?.toString() || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            field.onChange(value === '' ? undefined : Number.parseFloat(value));
                          }}
                          className="pr-8"
                        />
                        <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                          cm
                        </span>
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

          <div>
            <Controller
              name="itemMemo"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <>
                    <Label htmlFor="itemMemo" className="text-base">
                      <span className="inline-flex items-center gap-1">
                        {t('item.create:form.itemTransportSection.itemMemo.label')}
                        <HintTooltipAuto i18nKey="item.create:form.itemTransportSection.itemMemo.label" />
                      </span>
                    </Label>
                    <Textarea
                      aria-invalid={!!fieldState.error}
                      id="itemMemo"
                      rows={2}
                      placeholder={t('item.create:form.itemTransportSection.itemMemo.placeholder')}
                      value={field.value || ''}
                      onChange={field.onChange}
                    />
                  </>
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    {t('item.create:form.itemTransportSection.itemMemo.description')}
                  </p>
                </>
              )}
            />
          </div>
        </div>
        <Separator className="mt-8" />
      </AccordionContent>
    </AccordionItem>
  );
};

export default ItemTransportSection;
