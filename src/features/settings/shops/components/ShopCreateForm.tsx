import { yupResolver } from '@hookform/resolvers/yup';
import {
  ArrowBranchIcon,
  Badge,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useEffect, useMemo } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { SHIPPER_SETTING_TYPE_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { JP_PREFECTURES } from '../../../../shared/constants/ui';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useDelivSlipIssueMethods, useEcSiteCodes } from '../../../../shared/systemMasters/hooks';
import {
  getDelivSlipIssueMethodAllowedCodes,
  toDelivSlipIssueMethodOptions,
} from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import type { ApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import { useProfileQuery } from '../../profile/hooks';
import type { InternalCreateShopRequestDto } from '../dto';
import { type CreateShopFormType, createShopSchema, defaultCreateShopFormValues } from '../form';
import { useCreateShop } from '../hooks';
import { ShopsTabsList } from './ShopsTabLists';

const ShopCreateForm: React.FC = () => {
  const navigate = useNavigate();
  const { ecSiteCodes, isEcSiteCodesLoading } = useEcSiteCodes();
  const { delivSlipIssueMethods, isDelivSlipIssueMethodsLoading } = useDelivSlipIssueMethods();
  const delivSlipIssueMethodCodes = useMemo(
    () => getDelivSlipIssueMethodAllowedCodes(delivSlipIssueMethods),
    [delivSlipIssueMethods],
  );
  const delivSlipIssueMethodOptions = useMemo(
    () =>
      toDelivSlipIssueMethodOptions({
        methods: delivSlipIssueMethods,
        t,
        translationPrefix: 'setting.shops:shopForm.fields.delivSlipIssueMethodCode',
      }),
    [delivSlipIssueMethods],
  );
  const { mutate: createShop, isPending: isCreating } = useCreateShop();
  const { refetch: fetchAccountSettings, isFetching: isFetchingAccountSettings } =
    useProfileQuery();

  const { control, handleSubmit, setValue, getValues } = useForm<CreateShopFormType>({
    resolver: yupResolver(
      createShopSchema(t, delivSlipIssueMethodCodes),
    ) as unknown as Resolver<CreateShopFormType>,
    defaultValues: defaultCreateShopFormValues,
    mode: 'onChange',
  });

  useEffect(() => {
    if (delivSlipIssueMethodOptions.length === 0) {
      return;
    }
    const currentCode = getValues('delivSlipIssueMethodCode');
    if (!currentCode || !delivSlipIssueMethodCodes.includes(String(currentCode))) {
      setValue('delivSlipIssueMethodCode', delivSlipIssueMethodOptions[0].code, {
        shouldDirty: false,
      });
    }
  }, [delivSlipIssueMethodCodes, delivSlipIssueMethodOptions, getValues, setValue]);

  // Normalize prefecture: find matching prefecture name if prefName contains one
  const normalizePrefecture = (prefName: string | null): string => {
    if (!prefName) return '';
    // First check for exact match
    if (JP_PREFECTURES.includes(prefName)) {
      return prefName;
    }
    // Then check if any prefecture name is included in the value
    const matched = JP_PREFECTURES.find((pref) => prefName.includes(pref));
    return matched || '';
  };

  const handleReflectAddress = async () => {
    try {
      const response = await fetchAccountSettings();
      if (response.data) {
        const data = response.data;
        // Populate address fields from account settings
        if (data.zipCode) setValue('zipCode', data.zipCode);
        if (data.prefName) {
          const normalizedPref = normalizePrefecture(data.prefName);
          if (normalizedPref) {
            setValue('prefName', normalizedPref);
          }
        }
        if (data.address1) setValue('address1', data.address1);
        if (data.address2) setValue('address2', data.address2);
        if (data.phone) setValue('phone', data.phone);
        if (data.eMail) setValue('eMail', data.eMail);
        setValue('reflectAddressFromBasicInfo', true);
        toast.success(t('setting.shops:shopForm.reflectAddress.success'));
      }
    } catch (_error) {
      toast.error(t('setting.shops:shopForm.reflectAddress.error'));
    }
  };

  const handleSearchAddressByZipCode = async (zipCode: string) => {
    if (!zipCode) return;
    try {
      const normalizedZip = zipCode.replace(/-/g, '').trim();
      if (normalizedZip.length !== 7) return;

      const res = await SearchUtil.searchAddressByZipcloud(normalizedZip);
      if (!res) return;

      const normalizedPref = normalizePrefecture(res.address1);
      if (normalizedPref) setValue('prefName', normalizedPref);
      setValue('address1', [res.address2, res.address3].filter(Boolean).join(''));
      setValue('address2', '');
    } catch (error) {
      console.error('Error fetching address:', error);
    }
  };

  const onSubmit = (data: CreateShopFormType) => {
    const requestDto: InternalCreateShopRequestDto = {
      ecSiteCode: data.ecSiteCode,
      ecSiteManagePageURL: data.ecSiteManagePageURL || null,
      custShopName: data.custShopName,
      phonetic: data.phonetic || null,
      custShopNameS: data.custShopNameS,
      zipCode: data.zipCode,
      prefName: data.prefName,
      address1: data.address1,
      address2: data.address2,
      address3: data.address3 || null,
      phone: data.phone,
      eMail: data.eMail || null,
      shipperSettingTypeCode: data.shipperSettingTypeCode,
      autoOrderBundleFlag: data.autoOrderBundleFlag,
      giftFlagHideMoneyFlag: data.giftFlagHideMoneyFlag,
      optimalTransporterExchangeFlag: data.optimalTransporterExchangeFlag,
      delivSlipIssueMethodCode: data.delivSlipIssueMethodCode,
      custShopStoreName: data.custShopStoreName || null,
    };

    createShop(requestDto, {
      onSuccess: () => {
        toast.success(t('setting.shops:createForm.success'));
        navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
      },
      onError: (error: ApiError) => {
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors.map((e) => e.error.message).join('\n');
          toast.error(errorMessage);
        } else {
          toast.error(t('setting.shops:createForm.error'));
        }
      },
    });
  };

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
    }
  };

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
        <FeatureCard className="max-md:mx-0">
          <div className="flex flex-col gap-6 px-4 py-6 md:p-6">
            <ShopsTabsList active="new" />

            <TabsContent value="new">
              <div className="space-y-6">
                {/* Platform Information */}
                <div className="space-y-4">
                  <Controller
                    name="ecSiteCode"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="ecSiteCode" className="text-base flex items-center gap-1.5">
                          <Badge size="sm">{t('common:required')}</Badge>
                          <span className="inline-flex items-center gap-1">
                            {t('setting.shops:shopForm.fields.ecSiteCode.label')}
                            <HintTooltipAuto
                              i18nKey="setting.shops:shopForm.fields.ecSiteCode.label"
                              fallbackHintKey="ecSiteName"
                            />
                          </span>
                        </Label>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={isEcSiteCodesLoading}
                        >
                          <SelectTrigger
                            aria-invalid={!!fieldState.error}
                            id="ecSiteCode"
                            className="bg-white w-1/2 max-sm:w-full"
                          >
                            <SelectValue
                              placeholder={t(
                                'setting.shops:shopForm.fields.ecSiteCode.placeholder',
                              )}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {ecSiteCodes.map((site) => (
                              <SelectItem key={site.code} value={site.code}>
                                {site.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.error?.message && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </div>
                    )}
                  />

                  <Controller
                    name="ecSiteManagePageURL"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="flex flex-col">
                        <Label htmlFor="ecSiteManagePageURL" className="text-base">
                          <span className="inline-flex items-center gap-1">
                            <span className="max-md:hidden">
                              {t('setting.shops:shopForm.fields.ecSiteManagePageURL.label')}
                            </span>
                            <span className="md:hidden">
                              {t('setting.shops:shopForm.fields.ecSiteManagePageURL.labelMobile')}
                            </span>
                            <HintTooltipAuto
                              i18nKey="setting.shops:shopForm.fields.ecSiteManagePageURL.label"
                              fallbackHintKey="ecSiteManagePageURL"
                            />
                          </span>
                        </Label>
                        <Input
                          aria-invalid={!!fieldState.error}
                          id="ecSiteManagePageURL"
                          value={field.value || ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          placeholder={t(
                            'setting.shops:shopForm.fields.ecSiteManagePageURL.placeholder',
                          )}
                          className="bg-white"
                        />
                        {fieldState.error?.message && (
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                        )}
                      </div>
                    )}
                  />
                </div>

                {/* Separator */}
                <div className="border-t border-gray-200 mt-4 mb-10" />

                {/* Store Name Information */}
                <div className="space-y-4 pt-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:w-1/2">
                    <Controller
                      name="custShopName"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label
                            htmlFor="custShopName"
                            className="text-base flex items-center gap-1.5"
                          >
                            <Badge size="sm">{t('common:required')}</Badge>
                            <span className="inline-flex items-center gap-1">
                              {t('setting.shops:shopForm.fields.custShopName.label')}
                              <HintTooltipAuto
                                i18nKey="setting.shops:shopForm.fields.custShopName.label"
                                fallbackHintKey="custShopName"
                              />
                            </span>
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="custShopName"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t(
                              'setting.shops:shopForm.fields.custShopName.placeholder',
                            )}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="phonetic"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="phonetic" className="text-base">
                            <span className="inline-flex items-center gap-1">
                              {t('setting.shops:shopForm.fields.phonetic.label')}
                              <HintTooltipAuto
                                i18nKey="setting.shops:shopForm.fields.phonetic.label"
                                fallbackHintKey="custShopPhonetic"
                              />
                            </span>
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="phonetic"
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t('setting.shops:shopForm.fields.phonetic.placeholder')}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Controller
                      name="custShopNameS"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label
                            htmlFor="custShopNameS"
                            className="text-base flex items-center gap-1.5"
                          >
                            <Badge size="sm">{t('common:required')}</Badge>
                            <span className="inline-flex items-center gap-1">
                              {t('setting.shops:shopForm.fields.custShopNameS.label')}
                              <HintTooltipAuto
                                i18nKey="setting.shops:shopForm.fields.custShopNameS.label"
                                fallbackHintKey="custShopNameS"
                              />
                            </span>
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="custShopNameS"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t(
                              'setting.shops:shopForm.fields.custShopNameS.placeholder',
                            )}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>
                </div>

                <div className="border-t border-gray-200 my-4" />

                {/* Address Information */}
                <div className="space-y-4">
                  <Controller
                    name="reflectAddressFromBasicInfo"
                    control={control}
                    render={() => (
                      <button
                        type="button"
                        onClick={handleReflectAddress}
                        disabled={isFetchingAccountSettings}
                        className="mt-4 mb-8 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-2 py-2 text-sm text-gray-500 transition-colors hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ArrowBranchIcon className="h-4 w-4 text-gray-500" />
                        <span>
                          {t('setting.shops:createForm.fields.reflectAddressFromBasicInfo.label')}
                        </span>
                      </button>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:w-1/2">
                    <Controller
                      name="zipCode"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="zipCode" className="text-base flex items-center gap-1.5">
                            <Badge size="sm">{t('common:required')}</Badge>
                            {t('setting.shops:shopForm.fields.zipCode.label')}
                          </Label>
                          <div className="relative">
                            <Input
                              aria-invalid={!!fieldState.error}
                              id="zipCode"
                              value={field.value}
                              onChange={(e) => field.onChange(e.target.value)}
                              onBlur={() => handleSearchAddressByZipCode(field.value)}
                              placeholder={t('setting.shops:shopForm.fields.zipCode.placeholder')}
                              className="bg-white pl-8"
                            />
                          </div>
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="prefName"
                      control={control}
                      render={({ field, fieldState }) => {
                        // Find matching prefecture: exact match first, then check if any prefecture name is included in the value
                        const matchedValue = field.value
                          ? JP_PREFECTURES.includes(field.value)
                            ? field.value
                            : JP_PREFECTURES.find((pref) => field.value?.includes(pref))
                          : undefined;
                        return (
                          <div className="flex flex-col">
                            <Label
                              htmlFor="prefName"
                              className="text-base flex items-center gap-1.5"
                            >
                              <Badge size="sm">{t('common:required')}</Badge>
                              {t('setting.shops:shopForm.fields.prefName.label')}
                            </Label>
                            <Select
                              key={field.value}
                              value={matchedValue}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger
                                aria-invalid={!!fieldState.error}
                                id="prefName"
                                className="bg-white w-full"
                              >
                                <SelectValue
                                  placeholder={t(
                                    'setting.shops:shopForm.fields.prefName.placeholder',
                                  )}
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
                            {fieldState.error?.message && (
                              <p className="mt-1 text-sm text-red-500">
                                {fieldState.error.message}
                              </p>
                            )}
                          </div>
                        );
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <Controller
                      name="address1"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="address1" className="text-base flex items-center gap-1.5">
                            <Badge size="sm">{t('common:required')}</Badge>
                            {t('setting.shops:shopForm.fields.address1.label')}
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="address1"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t('setting.shops:shopForm.fields.address1.placeholder')}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="address2"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="address2" className="text-base flex items-center gap-1.5">
                            <Badge size="sm">{t('common:required')}</Badge>
                            {t('setting.shops:shopForm.fields.address2.label')}
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="address2"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t('setting.shops:shopForm.fields.address2.placeholder')}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="address3"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="address3" className="text-base">
                            <span className="inline-flex items-center gap-1">
                              {t('setting.shops:shopForm.fields.address3.label')}
                              <HintTooltipAuto i18nKey="setting.shops:shopForm.fields.address3.label" />
                            </span>
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="address3"
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t('setting.shops:shopForm.fields.address3.placeholder')}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Controller
                      name="phone"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="phone" className="text-base flex items-center gap-1.5">
                            <Badge size="sm">{t('common:required')}</Badge>
                            {t('setting.shops:shopForm.fields.phone.label')}
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="phone"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t('setting.shops:shopForm.fields.phone.placeholder')}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />

                    <Controller
                      name="eMail"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label htmlFor="eMail" className="text-base">
                            <span className="inline-flex items-center gap-1">
                              {t('setting.shops:shopForm.fields.eMail.label')}
                              <HintTooltipAuto i18nKey="setting.shops:shopForm.fields.eMail.label" />
                            </span>
                          </Label>
                          <Input
                            aria-invalid={!!fieldState.error}
                            id="eMail"
                            type="email"
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder={t('setting.shops:shopForm.fields.eMail.placeholder')}
                            className="bg-white"
                          />
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>
                </div>

                {/* Shipper Information */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <Controller
                      name="shipperSettingTypeCode"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <div className="border-t border-gray-200" />
                          <div className="pt-4">
                            <Label
                              htmlFor="shipperSettingTypeCode"
                              className="text-base flex items-center gap-1.5"
                            >
                              <Badge size="sm">{t('common:required')}</Badge>
                              <span className="inline-flex items-center gap-1">
                                {t('setting.shops:shopForm.fields.shipperSettingTypeCode.label')}
                                <HintTooltipAuto
                                  i18nKey="setting.shops:shopForm.fields.shipperSettingTypeCode.label"
                                  fallbackHintKey="shipperSettingTypeCode"
                                />
                              </span>
                            </Label>
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger
                                aria-invalid={!!fieldState.error}
                                id="shipperSettingTypeCode"
                                className="bg-white w-1/2 max-sm:w-full"
                              >
                                <SelectValue
                                  placeholder={t(
                                    'setting.shops:shopForm.fields.shipperSettingTypeCode.placeholder',
                                  )}
                                />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={SHIPPER_SETTING_TYPE_CODE.STORE_ONLY}>
                                  {t(
                                    'setting.shops:shopForm.fields.shipperSettingTypeCode.options.storeOnly',
                                  )}
                                </SelectItem>
                                <SelectItem value={SHIPPER_SETTING_TYPE_CODE.STORE_AND_BUYER}>
                                  {t(
                                    'setting.shops:shopForm.fields.shipperSettingTypeCode.options.storeAndBuyer',
                                  )}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>
                </div>

                {/* Separator */}
                <div className="border-t border-gray-200 my-4" />

                {/* Settings Toggles */}
                <div className="space-y-4">
                  <div className="space-y-6">
                    <Controller
                      name="autoOrderBundleFlag"
                      control={control}
                      render={({ field }) => (
                        <div className="flex items-center gap-3">
                          <Switch
                            id="autoOrderBundleFlag"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="autoOrderBundleFlag"
                              className="text-base flex items-center gap-1"
                            >
                              <span className="inline-flex items-center gap-1">
                                {t('setting.shops:shopForm.fields.autoOrderBundleFlag.label')}
                                <HintTooltipAuto
                                  i18nKey="setting.shops:shopForm.fields.autoOrderBundleFlag.label"
                                  fallbackHintKey="autoOrderBundleFlag"
                                />
                              </span>
                            </Label>
                          </div>
                        </div>
                      )}
                    />

                    {/* Separator */}
                    <div className="border-t border-gray-200 my-4" />

                    <Controller
                      name="giftFlagHideMoneyFlag"
                      control={control}
                      render={({ field }) => (
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <Switch
                              id="giftFlagHideMoneyFlag"
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                            <div className="flex items-center gap-2">
                              <Label
                                htmlFor="giftFlagHideMoneyFlag"
                                className="text-base flex items-center gap-1"
                              >
                                <span className="inline-flex items-center gap-1">
                                  {t('setting.shops:shopForm.fields.giftFlagHideMoneyFlag.label')}
                                  <HintTooltipAuto
                                    i18nKey="setting.shops:shopForm.fields.giftFlagHideMoneyFlag.label"
                                    fallbackHintKey="giftFlagHideMoneyFlag"
                                  />
                                </span>
                              </Label>
                            </div>
                          </div>
                          <p className="text-sm text-gray-500">
                            {t('setting.shops:shopForm.fields.giftFlagHideMoneyFlag.description')}
                          </p>
                        </div>
                      )}
                    />

                    <Controller
                      name="optimalTransporterExchangeFlag"
                      control={control}
                      render={({ field }) => (
                        <div className="flex items-center gap-3">
                          <Switch
                            id="optimalTransporterExchangeFlag"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="optimalTransporterExchangeFlag"
                              className="text-base flex items-center gap-1"
                            >
                              <span className="inline-flex items-center gap-1">
                                {t(
                                  'setting.shops:shopForm.fields.optimalTransporterExchangeFlag.label',
                                )}
                                <HintTooltipAuto
                                  i18nKey="setting.shops:shopForm.fields.optimalTransporterExchangeFlag.label"
                                  fallbackHintKey="optimalTransporterExchangeFlag"
                                />
                              </span>
                            </Label>
                          </div>
                        </div>
                      )}
                    />

                    {/* Separator */}
                    <div className="border-t border-gray-200 my-4" />

                    <Controller
                      name="delivSlipIssueMethodCode"
                      control={control}
                      render={({ field, fieldState }) => (
                        <div className="flex flex-col">
                          <Label
                            htmlFor="delivSlipIssueMethodCode"
                            className="text-base flex items-center gap-1"
                          >
                            <Badge size="sm">{t('common:required')}</Badge>
                            <span className="inline-flex items-center gap-1">
                              {t('setting.shops:shopForm.fields.delivSlipIssueMethodCode.label')}
                              <HintTooltipAuto
                                i18nKey="setting.shops:shopForm.fields.delivSlipIssueMethodCode.label"
                                fallbackHintKey="delivSlipIssueMethodCode"
                              />
                            </span>
                          </Label>
                          <Select
                            value={field.value != null ? String(field.value) : ''}
                            onValueChange={(v) =>
                              field.onChange(v != null && v !== '' ? String(v) : v)
                            }
                            disabled={isDelivSlipIssueMethodsLoading}
                          >
                            <SelectTrigger
                              aria-invalid={!!fieldState.error}
                              id="delivSlipIssueMethodCode"
                              className="bg-white w-1/2 max-sm:w-full"
                            >
                              <SelectValue
                                placeholder={t(
                                  'setting.shops:shopForm.fields.delivSlipIssueMethodCode.placeholder',
                                )}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {delivSlipIssueMethodOptions.map((option) => (
                                <SelectItem key={option.code} value={option.code}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {fieldState.error?.message && (
                            <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                          )}
                          <p className="mt-1 text-sm text-gray-500">
                            {t(
                              'setting.shops:shopForm.fields.delivSlipIssueMethodCode.description',
                            )}
                          </p>
                        </div>
                      )}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>
          <FeatureCardFooter className="mt-0 flex-col gap-3 border-t border-gray-200 bg-white px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6 md:py-4">
            <Button
              variant="outline"
              type="button"
              onClick={handleBack}
              className="font-semibold text-gray-600 max-md:w-full"
            >
              {t('common:cancel')}
            </Button>
            <Button type="submit" size="lg" disabled={isCreating} className="max-md:w-full">
              {isCreating ? t('common:saving') : t('common:save')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default ShopCreateForm;
