import {
  ArrowCrossIcon,
  Badge,
  Combobox,
  HintTooltip,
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
import { useMemo } from 'react';
import { type Control, Controller } from 'react-hook-form';
import type { InternalGetPaymentMethodResponseDto } from '../../../../../shared/systemMasters/dto';
import type { InternalShopSummaryDto } from '../../../shops/dto';
import { shopsToComboboxOptions } from '../../../shops/shopComboboxOptions';
import type { PaymentMethodsCreateFormValues } from '../../form';

const FormFieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message || message.trim().length === 0) return null;
  return <p className="mt-1 text-sm text-red-500">{message}</p>;
};

interface PaymentMethodsCreateFormProps {
  control: Control<PaymentMethodsCreateFormValues>;
  shops: InternalShopSummaryDto[];
  paymentMethods: InternalGetPaymentMethodResponseDto[];
}

export const PaymentMethodsCreateForm: React.FC<PaymentMethodsCreateFormProps> = ({
  control,
  shops,
  paymentMethods,
}) => {
  const shopComboboxOptions = useMemo(() => shopsToComboboxOptions(shops), [shops]);
  return (
    <div className="flex flex-col gap-6 text-left">
      <div className="w-full md:w-1/2">
        <Controller
          name="custShopCode"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <Label
                htmlFor="payment-methods-shop"
                className="text-base font-medium text-gray-800 flex items-center gap-2"
              >
                <Badge size="sm">{t('common:required')}</Badge>
                {t('setting.payment-methods:create.form.shop.label')}
                <HintTooltip
                  description={t('hint-tooltip:custShopCode.description')}
                  linkLabel={t('hint-tooltip:custShopCode.linkLabel')}
                  linkUrl={t('hint-tooltip:custShopCode.linkUrl')}
                  linkTarget="_blank"
                />
              </Label>
              <Combobox
                aria-invalid={!!fieldState.error}
                id="payment-methods-shop"
                name="custShopCode"
                className="mt-2 bg-white w-1/2 max-sm:w-full rounded-xs"
                options={shopComboboxOptions}
                value={field.value ?? ''}
                onValueChange={field.onChange}
                placeholder={t('setting.payment-methods:create.form.shop.placeholder')}
                searchPlaceholder={t('setting.payment-methods:create.form.shop.placeholder')}
                emptyMessage={t('common:shopCombobox.emptyMessage')}
              />
              <FormFieldError message={fieldState.error?.message} />
            </>
          )}
        />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="flex-1">
          <Controller
            name="paymentMethodNameFrom"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label
                  htmlFor="payment-methods-name-from"
                  className="text-base font-medium text-gray-800 flex items-center gap-2"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.payment-methods:create.form.paymentMethodFrom.label')}
                  <HintTooltip
                    description={t('hint-tooltip:paymentMethodNameFrom.description')}
                    linkLabel={t('hint-tooltip:paymentMethodNameFrom.linkLabel')}
                    linkUrl={t('hint-tooltip:paymentMethodNameFrom.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Input
                  aria-invalid={!!fieldState.error}
                  id="payment-methods-name-from"
                  className="mt-2 bg-white w-full rounded-xs"
                  placeholder={t(
                    'setting.payment-methods:create.form.paymentMethodFrom.placeholder',
                  )}
                  {...field}
                />
                <FormFieldError message={fieldState.error?.message} />
              </>
            )}
          />
        </div>

        <div className="flex items-center justify-center text-gray-600 md:pt-10.5">
          <ArrowCrossIcon className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <Controller
            name="paymentMethodCodeTo"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label
                  htmlFor="payment-methods-code-to"
                  className="text-base font-medium text-gray-800 flex items-center gap-2"
                >
                  <Badge size="sm">{t('common:required')}</Badge>
                  {t('setting.payment-methods:create.form.paymentMethodTo.label')}
                  <HintTooltip
                    description={t('hint-tooltip:paymentMethodCodeTo.description')}
                    linkLabel={t('hint-tooltip:paymentMethodCodeTo.linkLabel')}
                    linkUrl={t('hint-tooltip:paymentMethodCodeTo.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    aria-invalid={!!fieldState.error}
                    id="payment-methods-code-to"
                    className="mt-2 bg-white w-full rounded-xs"
                  >
                    <SelectValue
                      placeholder={t(
                        'setting.payment-methods:create.form.paymentMethodTo.placeholder',
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethods.map((paymentMethod) => (
                      <SelectItem key={paymentMethod.code} value={paymentMethod.code}>
                        {paymentMethod.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormFieldError message={fieldState.error?.message} />
              </>
            )}
          />
        </div>
      </div>
    </div>
  );
};
