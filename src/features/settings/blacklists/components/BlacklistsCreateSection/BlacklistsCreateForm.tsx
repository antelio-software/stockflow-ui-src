import { Input, Label } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller } from 'react-hook-form';
import { FormFieldError } from '../../../../../shared/parts/FormFieldError';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import type { BlacklistCreateFormType } from '../../form';

interface BlacklistsCreateFormProps {
  control: Control<BlacklistCreateFormType>;
  placeholder: string;
}

export const BlacklistsCreateForm: React.FC<BlacklistsCreateFormProps> = ({
  control,
  placeholder,
}) => {
  return (
    <div className="space-y-4 text-left">
      <div className="w-full md:w-1/2">
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label htmlFor="blacklist-name" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.blacklists:newForm.name')}
                  <HintTooltipAuto i18nKey="setting.blacklists:newForm.name" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="blacklist-name"
                className="mt-2 bg-white w-1/2 max-md:w-full"
                placeholder={placeholder}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>

      <div className="w-full md:w-1/2">
        <Controller
          name="address"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label htmlFor="blacklist-address" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.blacklists:newForm.address.label')}
                  <HintTooltipAuto i18nKey="setting.blacklists:newForm.address.label" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="blacklist-address"
                className="mt-2 bg-white w-1/2 max-md:w-full"
                placeholder={placeholder}
                {...field}
              />
              <p className="mt-2 text-sm text-gray-500 whitespace-pre-line">
                {t('setting.blacklists:newForm.address.description')}
              </p>
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>

      <div className="w-full md:w-1/2">
        <Controller
          name="phone"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label htmlFor="blacklist-phone" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.blacklists:newForm.phone')}
                  <HintTooltipAuto i18nKey="setting.blacklists:newForm.phone" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="blacklist-phone"
                className="mt-2 bg-white w-1/2 max-md:w-full"
                placeholder={placeholder}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>

      <div className="w-full md:w-1/2">
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label htmlFor="blacklist-email" className="text-base font-medium text-gray-800">
                <span className="inline-flex items-center gap-1">
                  {t('setting.blacklists:newForm.email')}
                  <HintTooltipAuto i18nKey="setting.blacklists:newForm.email" />
                </span>
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="blacklist-email"
                type="email"
                className="mt-2 bg-white w-1/2 max-md:w-full"
                placeholder={placeholder}
                {...field}
              />
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>
    </div>
  );
};
