import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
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
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import type { CreateItemFormType } from '../../form';

interface ItemExpirationSectionProps {
  control: Control<CreateItemFormType>;
  onToggleSwitch: (checked: boolean) => void;
}

export const ItemExpirationSection: React.FC<ItemExpirationSectionProps> = ({
  control,
  onToggleSwitch,
}) => {
  const handleSwitchChange = (
    checked: boolean,
    field: ControllerRenderProps<CreateItemFormType, 'checkDateExpirationFlag'>,
  ) => {
    field.onChange(checked);
    onToggleSwitch(checked);
  };

  return (
    <AccordionItem value={ItemCreateSectionId.ITEM_EXPIRATION_SECTION}>
      <div className="flex items-center justify-between">
        <Controller
          name="checkDateExpirationFlag"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="checkDateExpirationFlag" className="text-md font-semibold">
                <span className="inline-flex items-center gap-1">
                  {t('item.create:form.itemExpirationSection.title')}
                  <HintTooltipAuto
                    i18nKey="item.create:form.itemExpirationSection.title"
                    fallbackHintKey="checkDateExpirationFlag"
                  />
                </span>
              </Label>
              <Switch
                id="checkDateExpirationFlag"
                name="checkDateExpirationFlag"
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
              name="daysBeforeShippingDeadline"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <Label
                    htmlFor="daysBeforeShippingDeadline"
                    className="flex items-center gap-2 text-base"
                  >
                    <Badge size="sm" className="mr-1.5">
                      {t('common:required')}
                    </Badge>
                    {t('item.create:form.itemExpirationSection.daysBeforeShippingDeadline.label')}
                    <HintTooltip
                      description={t(
                        'hint-tooltip:itemCreate.daysBeforeShippingDeadline.description',
                      )}
                      linkLabel={t('hint-tooltip:itemCreate.daysBeforeShippingDeadline.linkLabel')}
                      linkUrl={t('hint-tooltip:itemCreate.daysBeforeShippingDeadline.linkUrl')}
                      linkTarget="_blank"
                    />
                  </Label>
                  <div className="relative group">
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="daysBeforeShippingDeadline"
                      type="number"
                      placeholder={t(
                        'item.create:form.itemExpirationSection.daysBeforeShippingDeadline.placeholder',
                      )}
                      value={field.value?.toString() || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? undefined : Number.parseFloat(value));
                      }}
                      className="pr-10"
                    />
                    <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                      days
                    </span>
                  </div>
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

export default ItemExpirationSection;
