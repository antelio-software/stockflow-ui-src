import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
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
import { type Control, Controller, useWatch } from 'react-hook-form';
import { ItemUpdateSectionId } from '.';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useSuppliers } from '../../../settings/suppliers/hooks';
import type { UpdateItemFormType } from '../../form';

interface ItemOrderSupplierSectionProps {
  control: Control<UpdateItemFormType>;
}

export const ItemOrderSupplierSection: React.FC<ItemOrderSupplierSectionProps> = ({ control }) => {
  const { suppliers } = useSuppliers();
  const setItemFlag = useWatch({ control, name: 'setItemFlag' });

  return (
    <AccordionItem value={ItemUpdateSectionId.ITEM_ORDER_SUPPLIER_SECTION}>
      <AccordionTrigger size="lg" iconPosition="end" className="font-semibold">
        <span className="inline-flex items-center gap-1">
          {t('item.create:form.itemOrderSupplierSection.title')}
          <HintTooltipAuto i18nKey="item.create:form.itemOrderSupplierSection.title" />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="w-full space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="col-span-full md:col-span-4">
              <Controller
                name="supplierCode"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="supplierCode" className="text-base">
                      {t('item.create:form.itemOrderSupplierSection.supplierCode.label')}
                    </Label>
                    <Select
                      value={field.value ?? ''}
                      onValueChange={field.onChange}
                      disabled={setItemFlag}
                    >
                      <SelectTrigger
                        aria-invalid={!!fieldState.error}
                        id="supplierCode"
                        className="w-full bg-white"
                        value={field.value}
                      >
                        <SelectValue
                          placeholder={t(
                            'item.create:form.itemOrderSupplierSection.supplierCode.placeholder',
                          )}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.code} value={supplier.code}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div className="col-span-full md:col-span-3">
              <Controller
                name="qtyPOPoint"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="qtyPOPoint" className="text-base">
                      {t('item.create:form.itemOrderSupplierSection.qtyPOPoint.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="qtyPOPoint"
                      type="number"
                      min={1}
                      step={1}
                      placeholder={t(
                        'item.create:form.itemOrderSupplierSection.qtyPOPoint.placeholder',
                      )}
                      value={field.value?.toString() ?? ''}
                      disabled={setItemFlag}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? undefined : Number.parseInt(value, 10));
                      }}
                    />
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div className="col-span-full md:col-span-3">
              <Controller
                name="qtyPOLot"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="qtyPOLot" className="text-base">
                      {t('item.create:form.itemOrderSupplierSection.qtyPOLot.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="qtyPOLot"
                      type="number"
                      min={1}
                      step={1}
                      placeholder={t(
                        'item.create:form.itemOrderSupplierSection.qtyPOLot.placeholder',
                      )}
                      value={field.value?.toString() ?? ''}
                      disabled={setItemFlag}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? undefined : Number.parseInt(value, 10));
                      }}
                    />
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

export default ItemOrderSupplierSection;
