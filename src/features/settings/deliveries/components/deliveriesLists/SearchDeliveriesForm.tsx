import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Input, Label } from '@acme/design-system';
import { t } from 'i18next';
import type { Dispatch, FC, SetStateAction } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { HintTooltipAuto } from '../../../../../shared/parts/HintTooltipByKey';
import SearchFormAccordion from '../../../../../shared/parts/SearchFormAccordion';
import { SearchFormFieldGroup, SearchFormRow } from '../../../../../shared/parts/SearchFormRow';
import type { SearchDeliveriesFormType } from '../form';

const FormFieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <p className="text-sm text-red-500 mt-1">{message}</p>;
};

const EC_CUSTOMER_NAME_OR_CODE_MAX_LENGTH = 100;

type SearchDeliveriesFormProps = {
  searchCondition: SearchDeliveriesFormType;
  setSearchCondition: Dispatch<SetStateAction<SearchDeliveriesFormType>>;
  onSearch: (condition: SearchDeliveriesFormType) => void;
};

const SearchDeliveriesForm: FC<SearchDeliveriesFormProps> = ({
  searchCondition,
  setSearchCondition,
  onSearch,
}) => {
  const schema = yup.object({
    ecCustomerNameOrCode: yup
      .string()
      .max(EC_CUSTOMER_NAME_OR_CODE_MAX_LENGTH, t('setting.deliveries:search.validation.maxLength'))
      .optional(),
  });

  const { control, handleSubmit } = useForm<SearchDeliveriesFormType>({
    resolver: yupResolver(schema) as Resolver<SearchDeliveriesFormType>,
    defaultValues: {
      ecCustomerNameOrCode: searchCondition.ecCustomerNameOrCode ?? '',
    },
    mode: 'onChange',
  });

  const onSubmit = (data: SearchDeliveriesFormType) => {
    const trimmed = data.ecCustomerNameOrCode?.trim() ?? '';
    const nextCondition = {
      ecCustomerNameOrCode: trimmed.length > 0 ? trimmed : undefined,
    };
    setSearchCondition(nextCondition);
    onSearch(nextCondition);
  };

  return (
    <SearchFormAccordion
      title={t('setting.deliveries:search.title')}
      accordionItemValue="deliveries-search"
      contentClassName="pt-1 pb-4"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <SearchFormRow variant="grid" columns={4} className="my-4 max-md:my-2 max-md:gap-2">
          <SearchFormFieldGroup columnSpan={4}>
            <Label
              htmlFor="ecCustomerNameOrCode"
              className="text-base flex items-center gap-1 mb-2"
            >
              <span className="inline-flex items-center gap-1">
                {t('setting.deliveries:search.ecCustomerNameOrCode.label')}
                <HintTooltipAuto i18nKey="setting.deliveries:search.ecCustomerNameOrCode.label" />
              </span>
            </Label>
            <div className="flex items-start gap-2 max-md:flex-col max-md:items-stretch">
              <div className="w-1/2 max-md:w-full">
                <Controller
                  control={control}
                  name="ecCustomerNameOrCode"
                  render={({ field, fieldState }) => (
                    <>
                      <Input
                        aria-invalid={!!fieldState.error}
                        id="ecCustomerNameOrCode"
                        className="bg-white rounded-xs w-full"
                        placeholder={t(
                          'setting.deliveries:search.ecCustomerNameOrCode.placeholder',
                        )}
                        value={field.value ?? ''}
                        onChange={field.onChange}
                      />
                      <FormFieldError message={fieldState.error?.message} />
                    </>
                  )}
                />
              </div>
              <Button variant="default" size="lg" type="submit" className="min-w-16 max-md:w-full">
                {t('setting.deliveries:search.submit')}
              </Button>
            </div>
          </SearchFormFieldGroup>
        </SearchFormRow>
      </form>
    </SearchFormAccordion>
  );
};

export default SearchDeliveriesForm;
