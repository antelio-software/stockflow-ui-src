import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Combobox,
  HintTooltip,
  Input,
  Label,
  Separator,
  Switch,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller, type ControllerRenderProps } from 'react-hook-form';
import { ItemCreateSectionId } from '.';
import { getCountryCodeOptions } from '../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { CreateItemFormType } from '../../form';

interface ItemForeignShipSectionProps {
  control: Control<CreateItemFormType>;
  onToggleSwitch: (checked: boolean) => void;
}

export const ItemForeignShipSection: React.FC<ItemForeignShipSectionProps> = ({
  control,
  onToggleSwitch,
}) => {
  const countryCodeOptions = getCountryCodeOptions(t);
  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<CreateItemFormType, 'foreignItemFlag'>,
  ) => {
    field.onChange(checked);
    onToggleSwitch(checked);
  };

  const handleComboboxChange = (
    field: ControllerRenderProps<CreateItemFormType, 'originCountryCode'>,
    value: string,
  ) => {
    field.onChange(value);
  };

  return (
    <AccordionItem value={ItemCreateSectionId.ITEM_FOREIGN_SHIP_SECTION}>
      <div className="flex items-center justify-between">
        <Controller
          name="foreignItemFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="foreignItemFlag" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('item.create:form.itemForeignShipSection.title')}
                  <HintTooltipAuto
                    i18nKey="item.create:form.itemForeignShipSection.title"
                    fallbackHintKey="foreignItemFlag"
                  />
                </span>
              </Label>
              <Switch
                id="foreignItemFlag"
                name="foreignItemFlag"
                checked={field.value}
                onCheckedChange={(checked) => handleSwitchChange(checked, field)}
              />
            </div>
          )}
        />
        <AccordionTrigger size="lg" iconPosition="end" disabled />
      </div>
      <AccordionContent>
        <div className="grid grid-cols-1 md:grid-cols-4 space-y-4 gap-4">
          <div>
            <Controller
              name="hSCode"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <Label htmlFor="hSCode" className="flex items-center gap-2 text-base">
                    {t('item.create:form.itemForeignShipSection.hSCode.label')}
                    <HintTooltip
                      description={t('hint-tooltip:hSCode.description')}
                      linkLabel={t('hint-tooltip:hSCode.linkLabel')}
                      linkUrl={t('hint-tooltip:hSCode.linkUrl')}
                      linkTarget="_blank"
                    />
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="hSCode"
                    placeholder={t('item.create:form.itemForeignShipSection.hSCode.placeholder')}
                    value={field.value?.toString() || ''}
                    onChange={field.onChange}
                  />
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
          <div>
            <Controller
              name="originCountryCode"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <Label htmlFor="originCountryCode" className="flex items-center gap-2 text-base">
                    {t('item.create:form.itemForeignShipSection.originCountryCode.label')}
                    <HintTooltip description={t('hint-tooltip:originCountryCode.description')} />
                  </Label>
                  <Combobox
                    aria-invalid={!!fieldState.error}
                    placeholder={t(
                      'item.create:form.itemForeignShipSection.originCountryCode.placeholder',
                    )}
                    name="originCountryCode"
                    value={field.value || ''}
                    onValueChange={(value) => handleComboboxChange(field, value)}
                    options={countryCodeOptions}
                    className="w-full mt-1"
                    emptyMessage={t(
                      'item.create:form.itemForeignShipSection.originCountryCode.searchEmptyMessage',
                    )}
                  />
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Controller
              name="productHSDescription1"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <Label htmlFor="productHSDescription1" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('item.create:form.itemForeignShipSection.productHSDescription1.label')}
                      <HintTooltipAuto i18nKey="item.create:form.itemForeignShipSection.productHSDescription1.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="productHSDescription1"
                    placeholder={t(
                      'item.create:form.itemForeignShipSection.productHSDescription1.placeholder',
                    )}
                    value={field.value || ''}
                    onChange={field.onChange}
                  />
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                </>
              )}
            />
          </div>
          <div>
            <Controller
              name="productHSDescription2"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  <Label htmlFor="productHSDescription2" className="text-base">
                    <span className="inline-flex items-center gap-1">
                      {t('item.create:form.itemForeignShipSection.productHSDescription2.label')}
                      <HintTooltipAuto i18nKey="item.create:form.itemForeignShipSection.productHSDescription2.label" />
                    </span>
                  </Label>
                  <Input
                    aria-invalid={!!fieldState.error}
                    id="productHSDescription2"
                    placeholder={t(
                      'item.create:form.itemForeignShipSection.productHSDescription2.placeholder',
                    )}
                    value={field.value || ''}
                    onChange={field.onChange}
                  />

                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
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

export default ItemForeignShipSection;
