import { yupResolver } from '@hookform/resolvers/yup';
import {
  ArrowCrossIcon,
  Badge,
  Button,
  Checkbox,
  HintTooltip,
  Input,
  Label,
  Separator,
  toast,
} from '@acme/design-system';
import { t } from 'i18next';
import { useMemo } from 'react';
import { Controller, type Resolver, useForm } from 'react-hook-form';
import { useItemSearch } from '../../../../shared/hooks/useItemSearch';
import Loading from '../../../../shared/layout/components/Loading';
import { ComboboxWithResolvedValue } from '../../../../shared/parts/ComboboxWithResolvedValue';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { type CreateItemMapFormType, createItemMapSchema } from '../../form';
import { useItemMapMutations } from '../../hooks';

interface CreateFormProps {
  custShopCode: string;
  onSuccess?: () => void;
}

export const CreateForm = ({ custShopCode, onSuccess }: CreateFormProps) => {
  const { createItemMaps, isCreating } = useItemMapMutations();
  const {
    displayList,
    isLoading: isLoadingItems,
    isSearching,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
  } = useItemSearch();

  const itemNoOptions = useMemo(
    () =>
      displayList
        .filter((item) => !!item.code)
        .map((item) => ({
          value: item.code,
          label: item.code,
        })),
    [displayList],
  );

  const itemNameOptions = useMemo(
    () =>
      displayList
        .filter((item) => !!item.code && !!item.name)
        .map((item) => ({
          value: item.code,
          label: item.name ?? '',
        })),
    [displayList],
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateItemMapFormType>({
    resolver: yupResolver(createItemMapSchema(t)) as Resolver<CreateItemMapFormType>,
    defaultValues: {
      ecItemNo: '',
      itemNo: '',
      syncStockFlag: false,
    },
  });

  const onSubmit = (form: CreateItemMapFormType) => {
    createItemMaps(
      {
        itemMaps: [
          {
            custShopCode,
            itemNo: form.itemNo,
            ecItemNo: form.ecItemNo,
            syncStockFlag: form.syncStockFlag,
          },
        ],
      },
      {
        onSuccess: () => {
          if (onSuccess) {
            onSuccess();
          }
        },
        onError: (error) => {
          toast.error(error.message || t('item.map-create:error'));
        },
      },
    );
  };

  if (isLoadingItems) {
    return <Loading />;
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-3 pb-4 bg-gray-50 border-gray-200 border px-4 max-md:px-3 rounded-lg"
    >
      <div className="flex flex-col max-md:gap-4 md:flex-row md:items-start gap-4 pt-8 max-md:pt-6">
        <div className="flex-1 max-md:w-full min-w-0">
          <Controller
            name="ecItemNo"
            control={control}
            render={({ field }) => (
              <>
                <Label htmlFor="ecItemNo" className="text-base flex items-center gap-1">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('item.map-create:form.ecItemNo.label')}
                  <HintTooltip
                    description={t('hint-tooltip:ecItemNo.description')}
                    linkLabel={t('hint-tooltip:ecItemNo.linkLabel')}
                    linkUrl={t('hint-tooltip:ecItemNo.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <Input
                  id="ecItemNo"
                  type="text"
                  {...field}
                  placeholder={t('item.map-create:form.ecItemNo.placeholder')}
                  className="w-full bg-white"
                />
                <p className="mt-1 text-sm text-gray-500">
                  {t('item.map-create:form.ecItemNo.description')}
                </p>
                {errors.ecItemNo && (
                  <p className="mt-1 text-sm text-red-500">{errors.ecItemNo.message}</p>
                )}
              </>
            )}
          />
        </div>
        <div className="flex justify-center items-center max-md:py-1 md:self-center">
          <ArrowCrossIcon className="max-md:rotate-90" />
        </div>
        <div className="flex-1 max-md:w-full min-w-0">
          <Controller
            name="itemNo"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label htmlFor="itemNo" className="text-base flex items-center gap-1">
                  <Badge size="sm" className="mr-1.5">
                    {t('common:required')}
                  </Badge>
                  {t('item.map-create:form.itemNo.label')}
                  <HintTooltip
                    title={t('hint-tooltip:itemNo.title')}
                    description={t('hint-tooltip:itemNo.description')}
                    linkLabel={t('hint-tooltip:itemNo.linkLabel')}
                    linkUrl={t('hint-tooltip:itemNo.linkUrl')}
                    linkTarget="_blank"
                  />
                </Label>
                <ComboboxWithResolvedValue
                  aria-invalid={!!fieldState.error}
                  placeholder={t('item.map-create:form.itemNo.placeholder')}
                  name="itemNo"
                  value={field.value || ''}
                  onValueChange={(value) => field.onChange(value)}
                  options={itemNoOptions}
                  onSearchChange={handleItemNoSearchChange}
                  isLoading={isSearching}
                  className="w-full bg-white h-10"
                  emptyMessage={t('item.map-create:form.itemNo.emptyMessage')}
                />
                <p className="mt-1 text-sm text-gray-500">
                  {t('item.map-create:form.itemNo.description')}
                </p>
                {fieldState.error && (
                  <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                )}
              </>
            )}
          />
        </div>
        <div className="flex-1 max-md:w-full min-w-0">
          <Controller
            name="itemNo"
            control={control}
            render={({ field, fieldState }) => (
              <>
                <Label htmlFor="itemName" className="text-base flex items-center gap-1 mt-1">
                  {t('item.map-create:form.itemName.label')}
                </Label>
                <ComboboxWithResolvedValue
                  aria-invalid={!!fieldState.error}
                  placeholder={t('item.map-create:form.itemName.placeholder')}
                  name="itemName"
                  value={field.value || ''}
                  onValueChange={(value) => field.onChange(value)}
                  options={itemNameOptions}
                  onSearchChange={handleItemNameSearchChange}
                  isLoading={isSearching}
                  className="w-full bg-white h-10"
                  emptyMessage={t('item.map-create:form.itemNo.emptyMessage')}
                />
              </>
            )}
          />
        </div>
        <div className="flex items-center space-x-2 my-2 w-48 max-md:w-full max-md:my-0 md:self-center">
          <Controller
            name="syncStockFlag"
            control={control}
            render={({ field }) => (
              <>
                <Checkbox
                  id="syncStockFlag"
                  className="bg-white"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label htmlFor="syncStockFlag" className="text-base flex items-center gap-1">
                  <span className="inline-flex items-center gap-1">
                    {t('item.map-create:form.syncStockFlag.label')}
                    <HintTooltipAuto i18nKey="item.map-create:form.syncStockFlag.label" />
                  </span>
                </Label>
              </>
            )}
          />
        </div>
      </div>
      <Separator className="my-4 max-md:my-3" />
      <div className="mt-6 max-md:mt-4 flex justify-center">
        <Button
          type="submit"
          variant="default"
          size="lg"
          disabled={isCreating}
          className="max-md:w-full"
        >
          {isCreating ? 'Registering...' : 'Register'}
        </Button>
      </div>
    </form>
  );
};
