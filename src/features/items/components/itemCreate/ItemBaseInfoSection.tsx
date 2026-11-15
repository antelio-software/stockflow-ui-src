import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Checkbox,
  HintTooltip,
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
import type React from 'react';
import { type Control, Controller } from 'react-hook-form';
import { ItemCreateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useItemGroupCodes, useItemTypeCodes } from '../../../../shared/systemMasters/hooks';
import type { CreateItemFormType } from '../../form';

interface ItemBaseInfoSectionProps {
  control: Control<CreateItemFormType>;
}

const ItemBaseInfoSection: React.FC<ItemBaseInfoSectionProps> = ({ control }) => {
  const { itemTypeCodes } = useItemTypeCodes();
  const { itemGroupCodes } = useItemGroupCodes();
  return (
    <AccordionItem value={ItemCreateSectionId.ITEM_BASE_INFO_SECTION}>
      <AccordionTrigger iconPosition="end" size="lg" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('item.create:form.itemBaseInfoSection.title')}
          <HintTooltipAuto i18nKey="item.create:form.itemBaseInfoSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="w-full space-y-4">
          {}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="col-span-full md:col-span-4">
              <Controller
                name="itemTypeCode"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="itemTypeCode" className="flex items-center gap-2 text-base">
                        <Badge size="sm" className="mr-1.5">
                          {t('common:required')}
                        </Badge>
                        {t('item.create:form.itemBaseInfoSection.itemTypeCode.label')}
                        <HintTooltip
                          description={t('hint-tooltip:itemTypeCode.description')}
                          linkLabel={t('hint-tooltip:itemTypeCode.linkLabel')}
                          linkUrl={t('hint-tooltip:itemTypeCode.linkUrl')}
                          linkTarget="_blank"
                        />
                      </Label>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          aria-invalid={!!fieldState.error}
                          id="itemTypeCode"
                          className="w-full"
                        >
                          <SelectValue
                            placeholder={t(
                              'item.create:form.itemBaseInfoSection.itemTypeCode.placeholder',
                            )}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {itemTypeCodes.map((item) => (
                            <SelectItem key={item.code} value={item.code}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div className="col-span-full md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-2 text-base">
                  {t('item.create:form.itemBaseInfoSection.idManageFlag.outsideLabel')}
                  <HintTooltip
                    description={t('hint-tooltip:idManageFlag.description')}
                    linkLabel={t('hint-tooltip:idManageFlag.linkLabel')}
                    linkUrl={t('hint-tooltip:idManageFlag.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Controller
                  name="idManageFlag"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 my-2">
                      <Checkbox
                        id="idManageFlag-checkbox"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <Label htmlFor="idManageFlag-checkbox" className="text-base">
                        <span className="inline-flex items-center gap-1">
                          {t('item.create:form.itemBaseInfoSection.idManageFlag.label')}
                          <HintTooltipAuto i18nKey="item.create:form.itemBaseInfoSection.idManageFlag.label" />
                        </span>
                      </Label>
                    </div>
                  )}
                />
                <p className="mt-1 text-sm text-gray-500">
                  {t('item.create:form.itemBaseInfoSection.idManageFlag.description')}
                </p>
              </div>
              <div>
                <Label className="flex items-center gap-2 text-base">
                  <span className="inline-flex items-center gap-1">
                    {t('item.create:form.itemBaseInfoSection.caseShippingFlag.outsideLabel')}
                    <HintTooltipAuto
                      i18nKey="item.create:form.itemBaseInfoSection.caseShippingFlag.outsideLabel"
                      fallbackHintKey="caseShippingFlag"
                    />
                  </span>
                </Label>
                <Controller
                  name="caseShippingFlag"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 my-2">
                      <Checkbox
                        id="caseShippingFlag-checkbox"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <Label htmlFor="caseShippingFlag-checkbox" className="text-base">
                        {t('item.create:form.itemBaseInfoSection.caseShippingFlag.label')}
                      </Label>
                    </div>
                  )}
                />
                <p className="mt-1 text-sm text-gray-500">
                  {t('item.create:form.itemBaseInfoSection.caseShippingFlag.description')}
                </p>
              </div>
            </div>
          </div>

          {}
          <div>
            <Controller
              name="itemName"
              control={control}
              render={({ field, fieldState }) => (
                <>
                  <>
                    <Label htmlFor="itemName" className="flex items-center gap-2 text-base">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      {t('item.create:form.itemBaseInfoSection.itemName.label')}
                      <HintTooltip
                        title={t('hint-tooltip:itemName.title')}
                        description={t('hint-tooltip:itemName.description')}
                      />
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="itemName"
                      placeholder={t('item.create:form.itemBaseInfoSection.itemName.placeholder')}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </>
                  {fieldState.error && (
                    <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    {t('item.create:form.itemBaseInfoSection.itemName.description')}
                  </p>
                </>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {}
            <div className="col-span-full md:col-span-4">
              <Controller
                name="itemNo"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="itemNo" className="flex items-center gap-2 text-base">
                        <Badge size="sm" className="mr-1.5">
                          {t('common:required')}
                        </Badge>
                        {t('item.create:form.itemBaseInfoSection.itemNo.label')}
                        <HintTooltip
                          description={t('hint-tooltip:itemNo.description')}
                          linkLabel={t('hint-tooltip:itemNo.linkLabel')}
                          linkUrl={t('hint-tooltip:itemNo.linkUrl')}
                          linkTarget="_blank"
                        />
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="itemNo"
                        placeholder={t('item.create:form.itemBaseInfoSection.itemNo.placeholder')}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">
                      {t('item.create:form.itemBaseInfoSection.itemNo.description')}
                    </p>
                  </>
                )}
              />
            </div>

            {}
            <div className="col-span-full md:col-span-4">
              <Controller
                name="gtinCode"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="gtinCode" className="flex items-center gap-2 text-base">
                      {t('item.create:form.itemBaseInfoSection.gtinCode.label')}
                      <HintTooltip
                        description={t('hint-tooltip:gtinCode.description')}
                        linkLabel={t('hint-tooltip:gtinCode.linkLabel')}
                        linkUrl={t('hint-tooltip:gtinCode.linkUrl')}
                        linkTarget="_blank"
                      />
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="gtinCode"
                      placeholder={t('item.create:form.itemBaseInfoSection.gtinCode.placeholder')}
                      value={field.value || ''}
                      onChange={field.onChange}
                    />
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">
                      {t('item.create:form.itemBaseInfoSection.gtinCode.description')}
                    </p>
                  </>
                )}
              />
            </div>
          </div>

          {}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="col-span-full md:col-span-4">
              <Controller
                name="itemGroupCode"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <>
                      <Label htmlFor="itemGroupCode" className="flex items-center gap-2 text-base">
                        <Badge size="sm" className="mr-1.5">
                          {t('common:required')}
                        </Badge>
                        {t('item.create:form.itemBaseInfoSection.itemGroupCode.label')}
                        <HintTooltip description={t('hint-tooltip:itemGroupCode.description')} />
                      </Label>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          aria-invalid={!!fieldState.error}
                          id="itemGroupCode"
                          className="w-full"
                        >
                          <SelectValue
                            placeholder={t(
                              'item.create:form.itemBaseInfoSection.itemGroupCode.placeholder',
                            )}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {itemGroupCodes.map((groupCode) => (
                            <SelectItem key={groupCode.code} value={groupCode.code}>
                              {groupCode.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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

export default ItemBaseInfoSection;
