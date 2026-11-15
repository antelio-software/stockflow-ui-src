import {
  Badge,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller, type FieldPath } from 'react-hook-form';
import { JP_PREFECTURES } from '../../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { UpdateEcCustomerFormType } from '../form';

const FormFieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message || message.trim().length === 0) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

type DeliveriesTextFieldProps = {
  control: Control<UpdateEcCustomerFormType>;
  name: FieldPath<UpdateEcCustomerFormType>;
  id: string;
  label: string;
  tooltipI18nKey?: string;
  tooltipFallbackHintKey?: string;
  placeholder?: string;
  required?: boolean;
  inputProps?: Omit<
    React.ComponentProps<typeof Input>,
    'value' | 'onChange' | 'name' | 'ref' | 'id'
  >;
};

const DeliveriesTextField: React.FC<DeliveriesTextFieldProps> = ({
  control,
  name,
  id,
  label,
  tooltipI18nKey,
  tooltipFallbackHintKey,
  placeholder,
  required = false,
  inputProps,
}) => {
  const labelClassName = 'text-base font-medium text-gray-800';
  const inputClassName = `mt-2 bg-white w-full rounded-xs${
    inputProps?.className ? ` ${inputProps.className}` : ''
  }`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div className="flex flex-col">
          <Label htmlFor={id} className={labelClassName}>
            {required && (
              <Badge size="sm" className="mr-1.5">
                {t('common:required')}
              </Badge>
            )}
            <span className="inline-flex items-center gap-1">
              {label}
              {tooltipI18nKey && (
                <HintTooltipAuto
                  i18nKey={tooltipI18nKey}
                  fallbackHintKey={tooltipFallbackHintKey}
                />
              )}
            </span>
          </Label>
          <Input
            aria-invalid={!!fieldState.error}
            id={id}
            className={inputClassName}
            placeholder={placeholder}
            {...field}
            {...inputProps}
          />
          <FormFieldError message={fieldState.error?.message} />
        </div>
      )}
    />
  );
};

interface DeliveriesEditFormProps {
  control: Control<UpdateEcCustomerFormType>;
}

export const DeliveriesEditForm: React.FC<DeliveriesEditFormProps> = ({ control }) => {
  return (
    <div className="flex flex-col gap-6 text-left">
      <DeliveriesTextField
        name="ecCustomerCode"
        control={control}
        id="ecCustomerCode"
        label={t('setting.deliveries:create.form.ecCustomerCode.label')}
        tooltipI18nKey="setting.deliveries:create.form.ecCustomerCode.label"
        tooltipFallbackHintKey="ecCustomerCode"
        inputProps={{ disabled: true, readOnly: true }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DeliveriesTextField
          name="name"
          control={control}
          id="ecCustomerName"
          label={t('setting.deliveries:create.form.name.label')}
          tooltipI18nKey="setting.deliveries:create.form.name.label"
          tooltipFallbackHintKey="ecCustomerName"
          placeholder={t('setting.deliveries:create.form.name.placeholder')}
          required={true}
        />
        <DeliveriesTextField
          name="namePhonetic"
          control={control}
          id="ecCustomerNamePhonetic"
          label={t('setting.deliveries:create.form.namePhonetic.label')}
          tooltipI18nKey="setting.deliveries:create.form.namePhonetic.label"
          tooltipFallbackHintKey="ecCustomerNamePhonetic"
          placeholder={t('setting.deliveries:create.form.namePhonetic.placeholder')}
        />
      </div>

      <div className="border-t border-gray-200" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DeliveriesTextField
          name="zipCode"
          control={control}
          id="ecCustomerZipCode"
          label={t('setting.deliveries:create.form.zipCode.label')}
          placeholder={t('setting.deliveries:create.form.zipCode.placeholder')}
          required={true}
        />
        <Controller
          name="prefName"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerPrefName" className="text-base font-medium text-gray-800">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.deliveries:create.form.prefName.label')}
              </Label>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  aria-invalid={!!fieldState.error}
                  id="ecCustomerPrefName"
                  className="mt-2 bg-white w-full rounded-xs"
                >
                  <SelectValue
                    placeholder={t('setting.deliveries:create.form.prefName.placeholder')}
                  />
                </SelectTrigger>
                <SelectContent>
                  {JP_PREFECTURES.map((prefecture) => (
                    <SelectItem key={prefecture} value={prefecture}>
                      {prefecture}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        <DeliveriesTextField
          name="address1"
          control={control}
          id="ecCustomerAddress1"
          label={t('setting.deliveries:create.form.address1.label')}
          placeholder={t('setting.deliveries:create.form.address1.placeholder')}
          required={true}
        />
        <DeliveriesTextField
          name="address2"
          control={control}
          id="ecCustomerAddress2"
          label={t('setting.deliveries:create.form.address2.label')}
          placeholder={t('setting.deliveries:create.form.address2.placeholder')}
        />
        <DeliveriesTextField
          name="address3"
          control={control}
          id="ecCustomerAddress3"
          label={t('setting.deliveries:create.form.address3.label')}
          placeholder={t('setting.deliveries:create.form.address3.placeholder')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DeliveriesTextField
          name="phone"
          control={control}
          id="ecCustomerPhone"
          label={t('setting.deliveries:create.form.phone.label')}
          placeholder={t('setting.deliveries:create.form.phone.placeholder')}
          required={true}
        />
        <DeliveriesTextField
          name="eMail"
          control={control}
          id="ecCustomerEmail"
          label={t('setting.deliveries:create.form.eMail.label')}
          placeholder={t('setting.deliveries:create.form.eMail.placeholder')}
        />
      </div>

      <div className="border-t border-gray-200" />

      <Controller
        name="memo"
        control={control}
        render={({ field }) => (
          <div className="flex flex-col w-1/2 max-md:w-full">
            <Label htmlFor="ecCustomerMemo" className="text-base font-medium text-gray-800">
              <span className="inline-flex items-center gap-1">
                {t('setting.deliveries:create.form.memo.label')}
                <HintTooltipAuto i18nKey="setting.deliveries:create.form.memo.label" />
              </span>
            </Label>
            <Textarea
              id="ecCustomerMemo"
              placeholder={t('setting.deliveries:create.form.memo.placeholder')}
              value={field.value}
              onChange={field.onChange}
              className="min-h-[96px] mt-2"
            />
          </div>
        )}
      />
    </div>
  );
};
