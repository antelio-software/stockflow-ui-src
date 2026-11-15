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
import { type Control, Controller, type UseFormSetValue } from 'react-hook-form';
import { JP_PREFECTURES } from '../../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import { SearchUtil } from '../../../../../utils/searchUtil';
import type { CreateEcCustomerFormType } from '../form';

const FormFieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message || message.trim().length === 0) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

interface DeliveriesCreateFormProps {
  control: Control<CreateEcCustomerFormType>;
  setValue: UseFormSetValue<CreateEcCustomerFormType>;
  showEcCustomerCode: boolean;
}

export const DeliveriesCreateForm: React.FC<DeliveriesCreateFormProps> = ({
  control,
  setValue,
  showEcCustomerCode,
}) => {
  const handleSearchAddressByZipCode = async (zipCode: string) => {
    try {
      const res = await SearchUtil.searchAddressByZipCode({
        zipCode,
        isCod: false,
        isSagawa: false,
      });
      setValue('prefName', res.address1);
      setValue('address1', res.address2);
      setValue('address2', res.address3);
    } catch (error) {
      console.error('Error fetching address:', error);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      {showEcCustomerCode && (
        <Controller
          name="ecCustomerCode"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label
                htmlFor="ecCustomerCode"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <span className="inline-flex items-center gap-1">
                  {t('setting.deliveries:create.form.ecCustomerCode.label')}
                  <HintTooltipAuto i18nKey="setting.deliveries:create.form.ecCustomerCode.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerCode"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.ecCustomerCode.placeholder')}
                {...field}
              />
              <p className="mt-1 text-sm text-gray-500">
                {t('setting.deliveries:create.form.ecCustomerCode.description')}
              </p>
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label
                htmlFor="ecCustomerName"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  {t('setting.deliveries:create.form.name.label')}
                  <HintTooltipAuto i18nKey="setting.deliveries:create.form.name.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerName"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.name.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
        <Controller
          name="namePhonetic"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label
                htmlFor="ecCustomerNamePhonetic"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <span className="inline-flex items-center gap-1">
                  {t('setting.deliveries:create.form.namePhonetic.label')}
                  <HintTooltipAuto i18nKey="setting.deliveries:create.form.namePhonetic.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerNamePhonetic"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.namePhonetic.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
      </div>

      <div className="border-t border-gray-200" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="zipCode"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerZipCode" className="text-base font-medium text-gray-800">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.deliveries:create.form.zipCode.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerZipCode"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.zipCode.placeholder')}
                {...field}
                onBlur={() => {
                  handleSearchAddressByZipCode(field.value ?? '');
                }}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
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
        <Controller
          name="address1"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerAddress1" className="text-base font-medium text-gray-800">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.deliveries:create.form.address1.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerAddress1"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.address1.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
        <Controller
          name="address2"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerAddress2" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.deliveries:create.form.address2.label')}
                  <HintTooltipAuto i18nKey="setting.deliveries:create.form.address2.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerAddress2"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.address2.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
        <Controller
          name="address3"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerAddress3" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.deliveries:create.form.address3.label')}
                  <HintTooltipAuto i18nKey="setting.deliveries:create.form.address3.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerAddress3"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.address3.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          name="phone"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerPhone" className="text-base font-medium text-gray-800">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.deliveries:create.form.phone.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerPhone"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.phone.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
        />
        <Controller
          name="eMail"
          control={control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col">
              <Label htmlFor="ecCustomerEmail" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.deliveries:create.form.eMail.label')}
                  <HintTooltipAuto i18nKey="setting.deliveries:create.form.eMail.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="ecCustomerEmail"
                className="mt-2 bg-white w-full rounded-xs"
                placeholder={t('setting.deliveries:create.form.eMail.placeholder')}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </div>
          )}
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
