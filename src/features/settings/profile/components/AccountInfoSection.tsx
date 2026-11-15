import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { type Control, Controller, type UseFormSetValue } from 'react-hook-form';
import { JP_PREFECTURES } from '../../../../shared/constants/ui';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { SearchUtil } from '../../../../utils/searchUtil';
import type { ProfileFormType } from '../form';

interface AccountInfoSectionProps {
  control: Control<ProfileFormType>;
  setValue: UseFormSetValue<ProfileFormType>;
}

export const AccountInfoSection: React.FC<AccountInfoSectionProps> = ({ control, setValue }) => {
  const handleSearchAddressByZipCode = async (zipCode: string) => {
    try {
      const res = await SearchUtil.searchAddressByZipCode({
        zipCode,
        isCod: false,
        isSagawa: false,
      });
      setValue('prefecture', res.address1);
      setValue('address1', res.address2);
      setValue('address2', res.address3);
    } catch (error) {
      console.error('Error fetching address:', error);
    }
  };

  return (
    <Accordion type="multiple" defaultValue={['account-info']} className="space-y-6">
      {/* Account Information Section */}
      <AccordionItem value="account-info">
        <AccordionTrigger iconPosition="end" size="lg" className="font-semibold text-lg">
          <span className="inline-flex items-center gap-1">
            {t('setting.profile:form.accountInfo.title')}
            <HintTooltipAuto i18nKey="setting.profile:form.accountInfo.title" />
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-4">
            <div>
              <Controller
                name="companyCode"
                control={control}
                render={({ field }) => (
                  <>
                    <Label htmlFor="companyCode" className="text-base mb-2">
                      {t('setting.profile:form.companyCode.label')}
                    </Label>
                    <Input
                      id="companyCode"
                      {...field}
                      disabled
                      className="bg-gray-100 w-1/4 max-md:w-1/2"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      {t('setting.profile:form.companyCode.description')}
                    </p>
                  </>
                )}
              />
            </div>

            <div>
              <Controller
                name="companyName"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="companyName" className="text-base mb-2">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      {t('setting.profile:form.companyName.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="companyName"
                      {...field}
                      placeholder={t('setting.profile:form.companyName.placeholder')}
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
                name="companyNamePhonetic"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="companyNamePhonetic" className="text-base mb-2">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      {t('setting.profile:form.companyNamePhonetic.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="companyNamePhonetic"
                      {...field}
                      placeholder={t('setting.profile:form.companyNamePhonetic.placeholder')}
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
                name="billingName"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="billingName" className="text-base mb-2 flex items-center gap-1">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      <span className="inline-flex items-center gap-1">
                        {t('setting.profile:form.billingName.label')}
                        <HintTooltipAuto
                          i18nKey="setting.profile:form.billingName.label"
                          fallbackHintKey="companyInvoiceName"
                        />
                      </span>
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="billingName"
                      {...field}
                      placeholder={t('setting.profile:form.billingName.placeholder')}
                    />
                    {fieldState.error && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Controller
                  name="postalCode"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Label htmlFor="postalCode" className="text-base mb-2">
                        <Badge size="sm" className="mr-1.5">
                          {t('common:required')}
                        </Badge>
                        {t('setting.profile:form.postalCode.label')}
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="postalCode"
                        {...field}
                        placeholder={t('setting.profile:form.postalCode.placeholder')}
                        onBlur={() => {
                          handleSearchAddressByZipCode(field.value ?? '');
                        }}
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
                  name="prefecture"
                  control={control}
                  render={({ field, fieldState }) => {
                    // Find matching prefecture: exact match first, then check if any prefecture name is included in the value
                    const matchedValue = field.value
                      ? JP_PREFECTURES.includes(field.value)
                        ? field.value
                        : JP_PREFECTURES.find((pref) => field.value?.includes(pref))
                      : undefined;
                    return (
                      <>
                        <Label htmlFor="prefecture" className="text-base mb-2">
                          <Badge size="sm" className="mr-1.5">
                            {t('common:required')}
                          </Badge>
                          {t('setting.profile:form.prefecture.label')}
                        </Label>
                        <Select
                          key={field.value}
                          value={matchedValue}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            aria-invalid={!!fieldState.error}
                            id="prefecture"
                            className="w-full"
                          >
                            <SelectValue
                              placeholder={t('setting.profile:form.prefecture.placeholder')}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {JP_PREFECTURES.map((pref) => (
                              <SelectItem key={pref} value={pref}>
                                {pref}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.error && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </>
                    );
                  }}
                />
              </div>
            </div>

            <div>
              <Controller
                name="address1"
                control={control}
                render={({ field, fieldState }) => (
                  <>
                    <Label htmlFor="address1" className="text-base mb-2">
                      <Badge size="sm" className="mr-1.5">
                        {t('common:required')}
                      </Badge>
                      {t('setting.profile:form.address1.label')}
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="address1"
                      {...field}
                      placeholder={t('setting.profile:form.address1.placeholder')}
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
                name="address2"
                control={control}
                render={({ field }) => (
                  <>
                    <Label htmlFor="address2" className="text-base mb-2">
                      <span className="inline-flex items-center gap-1">
                        {t('setting.profile:form.address2.label')}
                        <HintTooltipAuto i18nKey="setting.profile:form.address2.label" />
                      </span>
                    </Label>
                    <Input
                      id="address2"
                      {...field}
                      placeholder={t('setting.profile:form.address2.placeholder')}
                    />
                  </>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Label htmlFor="phoneNumber" className="text-base mb-2">
                        <Badge size="sm" className="mr-1.5">
                          {t('common:required')}
                        </Badge>
                        {t('setting.profile:form.phoneNumber.label')}
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="phoneNumber"
                        {...field}
                        placeholder={t('setting.profile:form.phoneNumber.placeholder')}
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
                  name="email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <>
                      <Label htmlFor="email" className="text-base mb-2">
                        <Badge size="sm" className="mr-1.5">
                          {t('common:required')}
                        </Badge>
                        {t('setting.profile:form.email.label')}
                      </Label>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="email"
                        type="email"
                        {...field}
                        placeholder={t('setting.profile:form.email.placeholder')}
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
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
