import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CautionCircleFilledIcon,
  CloseIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
  NavigateDownwardIcon,
  NavigatePreviousIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { useParams } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Resolver } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { SHIPPER_SETTING_TYPE_CODE } from '../../../../shared/constants/const';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { JP_PREFECTURES } from '../../../../shared/constants/ui';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import { getECMallColor } from '../../../../shared/parts/ECMallBadge';
import { HintTooltipAuto } from '../../../../shared/parts/HintTooltipByKey';
import { useDelivSlipIssueMethods, useEcSiteCodes } from '../../../../shared/systemMasters/hooks';
import {
  getDelivSlipIssueMethodAllowedCodes,
  normalizeDelivSlipIssueMethodCode,
  toDelivSlipIssueMethodOptions,
} from '../../../../shared/systemMasters/utils/delivSlipIssueMethod';
import type { ApiError } from '../../../../utils/axiosUtil';
import { SearchUtil } from '../../../../utils/searchUtil';
import type { InternalUpdateShopRequestDto } from '../dto';
import { type UpdateShopFormType, updateShopSchema } from '../form';
import { useDeleteShops, useShopDetailQuery, useUpdateShop } from '../hooks';

const ShopEditForm: React.FC = () => {
  const navigate = useNavigate();
  // @ts-ignore - see context
  const { custShopCode } = useParams({ strict: false }) as { custShopCode: string };
  const { ecSiteCodes, isEcSiteCodesLoading } = useEcSiteCodes();
  const { delivSlipIssueMethods, isDelivSlipIssueMethodsLoading, isDelivSlipIssueMethodsError } =
    useDelivSlipIssueMethods();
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
  const isDelivSlipIssueMethodUnavailable =
    isDelivSlipIssueMethodsError && delivSlipIssueMethods.length === 0;
  const { mutate: updateShop, isPending: isUpdating } = useUpdateShop();
  const { mutate: deleteShops, isPending: isDeleting } = useDeleteShops();
  const { data: shopData, isLoading, isError } = useShopDetailQuery(custShopCode);
  const [isDeleteMenuOpen, setIsDeleteMenuOpen] = useState(false);
  const hasInitializedForm = useRef(false);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{
    open: boolean;
  }>({
    open: false,
  });

  const { control, handleSubmit, reset, setValue } = useForm<UpdateShopFormType>({
    resolver: yupResolver(
      updateShopSchema(t, delivSlipIssueMethodCodes),
    ) as unknown as Resolver<UpdateShopFormType>,
    mode: 'onChange',
    defaultValues: {
      optimalTransporterExchangeFlag: true,
      delivSlipIssueMethodCode: '',
    } as Partial<UpdateShopFormType>,
  });

  useEffect(() => {
    if (!custShopCode) {
      return;
    }
    hasInitializedForm.current = false;
  }, [custShopCode]);

  const normalizePrefecture = useCallback((prefName: string | null): string => {
    if (!prefName) return '';
    if (JP_PREFECTURES.includes(prefName)) {
      return prefName;
    }
    const matched = JP_PREFECTURES.find((pref) => prefName.includes(pref));
    return matched || '';
  }, []);

  // Load shop data into form when available
  useEffect(() => {
    if (!shopData || hasInitializedForm.current || isDelivSlipIssueMethodsLoading) {
      return;
    }

    const normalizedPref = normalizePrefecture(shopData.prefName);

    const normalizedCode = normalizeDelivSlipIssueMethodCode(
      shopData.delivSlipIssueMethodCode,
      delivSlipIssueMethods,
    );
    const delivSlipIssueMethodCode = isDelivSlipIssueMethodUnavailable
      ? String(shopData.delivSlipIssueMethodCode ?? '')
      : (normalizedCode ?? delivSlipIssueMethodOptions[0]?.code ?? '');

    reset({
      ecSiteCode: shopData.ecSiteCode,
      ecSiteManagePageURL: shopData.ecSiteManagePageURL || '',
      custShopName: shopData.custShopName,
      phonetic: shopData.phonetic || '',
      custShopNameS: shopData.custShopNameS,
      reflectAddressFromBasicInfo: false,
      zipCode: shopData.zipCode,
      prefName: normalizedPref,
      address1: shopData.address1,
      address2: shopData.address2,
      address3: shopData.address3 || '',
      phone: shopData.phone,
      eMail: shopData.eMail || '',
      shipperSettingTypeCode: shopData.shipperSettingTypeCode,
      autoOrderBundleFlag: shopData.autoOrderBundleFlag,
      giftFlagHideMoneyFlag: shopData.giftFlagHideMoneyFlag,
      optimalTransporterExchangeFlag: shopData.optimalTransporterExchangeFlag ?? true,
      delivSlipIssueMethodCode,
      custShopStoreName: shopData.custShopStoreName || '',
      updateDateTime: shopData.updateDateTime,
    });
    hasInitializedForm.current = true;
  }, [
    normalizePrefecture,
    reset,
    shopData,
    delivSlipIssueMethods,
    delivSlipIssueMethodOptions,
    isDelivSlipIssueMethodsLoading,
    isDelivSlipIssueMethodUnavailable,
  ]);

  const handleBack = () => {
    navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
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

  const handleDelete = () => {
    setIsDeleteMenuOpen(false);
    setDeleteConfirmDialog({ open: true });
  };

  const handleConfirmDelete = () => {
    deleteShops(
      { custShopCodes: [custShopCode] },
      {
        onSuccess: (response) => {
          if (response && response.length > 0 && response[0].deleted) {
            toast.error(t('setting.shops:delete.success'));
            navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
          } else {
            toast.error(t('setting.shops:delete.error'));
            setDeleteConfirmDialog({ open: false });
          }
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:delete.error'));
          }
          setDeleteConfirmDialog({ open: false });
        },
      },
    );
  };

  const onSubmit = (data: UpdateShopFormType) => {
    if (!shopData) return;
    if (isDelivSlipIssueMethodUnavailable) {
      toast.error(
        t('setting.shops:shopForm.fields.delivSlipIssueMethodCode.masterDataUnavailable'),
      );
      return;
    }

    const requestDto: InternalUpdateShopRequestDto = {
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
      updateDateTime: data.updateDateTime,
    };

    updateShop(
      { custShopCode, params: requestDto },
      {
        onSuccess: () => {
          toast.success(t('setting.shops:editForm.success'));
          navigate({ to: PageDef[PageEnum.SETTINGS_SHOPS].path });
        },
        onError: (error: ApiError) => {
          if (error.errors && error.errors.length > 0) {
            const errorMessage = error.errors.map((e) => e.error.message).join('\n');
            toast.error(errorMessage);
          } else {
            toast.error(t('setting.shops:editForm.error'));
          }
        },
      },
    );
  };

  if (isLoading || isEcSiteCodesLoading) {
    return <Loading />;
  }

  if (isError || !shopData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-red-500">{t('setting.shops:error.loadFailed')}</div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-md:mb-24">
      <FeatureCard tone="bordered" className="max-md:mx-0">
        <div className="p-6 max-md:p-4">
          <div className="space-y-4">
            {/* Shop ID (Read-only) */}
            <div className="space-y-2">
              <Label htmlFor="custShopCode" className="text-base">
                <span className="flex items-center gap-1">
                  {t('setting.shops:editForm.fields.custShopCode.label')}
                  <HintTooltipAuto
                    i18nKey="setting.shops:editForm.fields.custShopCode.label"
                    fallbackHintKey="custShopCode"
                  />
                </span>
              </Label>
              <Input
                id="custShopCode"
                value={custShopCode}
                disabled
                className="w-full bg-gray-50 md:w-1/4"
              />
            </div>

            {/* Platform Information */}
            <div className="space-y-4">
              <Controller
                name="ecSiteCode"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <Label htmlFor="ecSiteCode" className="text-base flex items-center gap-1.5">
                      <Badge size="sm">{t('common:required')}</Badge>
                      <span className="flex items-center gap-1">
                        {t('setting.shops:shopForm.fields.ecSiteCode.label')}
                        <HintTooltipAuto
                          i18nKey="setting.shops:shopForm.fields.ecSiteCode.label"
                          fallbackHintKey="ecSiteName"
                        />
                      </span>
                    </Label>
                    <Select
                      key={field.value}
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled
                    >
                      <SelectTrigger
                        aria-invalid={!!fieldState.error}
                        id="ecSiteCode"
                        className="w-full bg-gray-50 md:w-1/2"
                      >
                        <SelectValue
                          placeholder={t('setting.shops:shopForm.fields.ecSiteCode.placeholder')}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {ecSiteCodes.map((site) => (
                          <SelectItem
                            key={site.code}
                            value={site.code}
                            badge={{
                              label: site.name,
                              dotColor: getECMallColor(site.code),
                            }}
                          >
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
                  <div className="space-y-2">
                    <Label htmlFor="ecSiteManagePageURL" className="text-base">
                      <span className="flex items-center gap-1">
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
            <div className="border-t border-gray-200 my-4" />

            {/* Store Name Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Controller
                  name="custShopName"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor="custShopName" className="text-base flex items-center gap-1.5">
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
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
                        placeholder={t('setting.shops:shopForm.fields.custShopName.placeholder')}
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
                    <div className="space-y-2">
                      <Label htmlFor="phonetic" className="text-base">
                        <span className="flex items-center gap-1">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Controller
                  name="custShopNameS"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label
                        htmlFor="custShopNameS"
                        className="text-base flex items-center gap-1.5"
                      >
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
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
                        placeholder={t('setting.shops:shopForm.fields.custShopNameS.placeholder')}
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

            {/* Address Information */}
            <div className="space-y-4">
              {/* Separator */}
              <div className="border-t border-gray-200 my-4" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Controller
                  name="zipCode"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label htmlFor="zipCode" className="text-base flex items-center gap-1.5">
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.zipCode.label')}
                        </span>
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
                      <div className="space-y-2">
                        <Label htmlFor="prefName" className="text-base flex items-center gap-1.5">
                          <Badge size="sm">{t('common:required')}</Badge>
                          <span className="flex items-center gap-1">
                            {t('setting.shops:shopForm.fields.prefName.label')}
                          </span>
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
                              placeholder={t('setting.shops:shopForm.fields.prefName.placeholder')}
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
                          <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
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
                    <div className="space-y-2">
                      <Label htmlFor="address1" className="text-base flex items-center gap-1.5">
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.address1.label')}
                        </span>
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
                    <div className="space-y-2">
                      <Label htmlFor="address2" className="text-base flex items-center gap-1.5">
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.address2.label')}
                        </span>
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
                    <div className="space-y-2">
                      <Label htmlFor="address3" className="text-base">
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.address3.label')}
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
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-base flex items-center gap-1.5">
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.phone.label')}
                        </span>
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
                    <div className="space-y-2">
                      <Label htmlFor="eMail" className="text-base">
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.eMail.label')}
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

            {/* Separator */}
            <div className="border-t border-gray-200 my-4" />

            {/* Shipper Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <Controller
                  name="shipperSettingTypeCode"
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className="space-y-2">
                      <Label
                        htmlFor="shipperSettingTypeCode"
                        className="text-base flex items-center gap-1.5"
                      >
                        <Badge size="sm">{t('common:required')}</Badge>
                        <span className="flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.shipperSettingTypeCode.label')}
                          <HintTooltipAuto
                            i18nKey="setting.shops:shopForm.fields.shipperSettingTypeCode.label"
                            fallbackHintKey="shipperSettingTypeCode"
                          />
                        </span>
                      </Label>
                      <Select key={field.value} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          aria-invalid={!!fieldState.error}
                          id="shipperSettingTypeCode"
                          className="bg-white w-1/2"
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
              <div className="space-y-4">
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
                      <Label
                        htmlFor="optimalTransporterExchangeFlag"
                        className="text-base flex items-center gap-1"
                      >
                        <span className="inline-flex items-center gap-1">
                          {t('setting.shops:shopForm.fields.optimalTransporterExchangeFlag.label')}
                          <HintTooltipAuto
                            i18nKey="setting.shops:shopForm.fields.optimalTransporterExchangeFlag.label"
                            fallbackHintKey="optimalTransporterExchangeFlag"
                          />
                        </span>
                      </Label>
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
                        value={field.value != null && field.value !== '' ? String(field.value) : ''}
                        onValueChange={(v) => {
                          if (v != null && v !== '') field.onChange(String(v));
                        }}
                        disabled={
                          isDelivSlipIssueMethodsLoading || isDelivSlipIssueMethodUnavailable
                        }
                      >
                        <SelectTrigger
                          aria-invalid={!!fieldState.error}
                          id="delivSlipIssueMethodCode"
                          className="bg-white w-1/2"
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
                      {isDelivSlipIssueMethodUnavailable && (
                        <p className="mt-1 text-sm text-red-500">
                          {t(
                            'setting.shops:shopForm.fields.delivSlipIssueMethodCode.masterDataUnavailable',
                          )}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-gray-500">
                        {t('setting.shops:shopForm.fields.delivSlipIssueMethodCode.description')}
                      </p>
                    </div>
                  )}
                />
              </div>
            </div>

            {/* Shop Name on Delivery Note */}
            <div className="space-y-4">
              <Controller
                name="custShopStoreName"
                control={control}
                render={({ field, fieldState }) => (
                  <div className="space-y-2">
                    <Label
                      htmlFor="custShopStoreName"
                      className="text-base flex items-center gap-1.5"
                    >
                      <Badge size="sm">{t('common:required')}</Badge>
                      <span className="flex items-center gap-1">
                        {t('setting.shops:shopForm.fields.custShopStoreName.label')}
                        <HintTooltipAuto
                          i18nKey="setting.shops:shopForm.fields.custShopStoreName.label"
                          fallbackHintKey="custShopStoreName"
                        />
                      </span>
                    </Label>
                    <Input
                      aria-invalid={!!fieldState.error}
                      id="custShopStoreName"
                      value={field.value || ''}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={t('setting.shops:shopForm.fields.custShopStoreName.placeholder')}
                      className="bg-white"
                    />
                    {fieldState.error?.message && (
                      <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-1 whitespace-pre-line">
                      {t('setting.shops:shopForm.fields.custShopStoreName.description')}
                    </p>
                  </div>
                )}
              />
            </div>
          </div>
        </div>
        <FeatureCardFooter className="mt-0 flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:px-6">
          <Button
            variant="outline"
            type="button"
            onClick={handleBack}
            className="font-semibold text-gray-600 max-md:w-full"
          >
            <NavigatePreviousIcon className="mr-2 h-4 w-4" />
            {t('common:back')}
          </Button>
          <div className="max-md:hidden items-center gap-0 md:ml-auto md:flex">
            <Button
              type="submit"
              size="lg"
              disabled={isUpdating || isDelivSlipIssueMethodUnavailable}
              className="rounded-r-none border-r-0"
            >
              {isUpdating ? t('common:saving') : t('common:save')}
            </Button>
            <Popover open={isDeleteMenuOpen} onOpenChange={setIsDeleteMenuOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  size="lg"
                  disabled={isUpdating}
                  className={`rounded-l-none border-l border-white/20 px-2 ${
                    isDeleteMenuOpen ? 'bg-teal-600' : ''
                  }`}
                  aria-label={t('setting.shops:editForm.delete')}
                >
                  {isDeleteMenuOpen ? (
                    <CloseIcon className="h-4 w-4 text-white" />
                  ) : (
                    <NavigateDownwardIcon className="h-4 w-4 text-white" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-1 w-auto min-w-[120px]" side="top" align="end">
                <Button
                  variant="ghost"
                  className="w-full py-1.5 hover:bg-red-50 text-red-600 rounded text-left justify-start hover:text-red-600"
                  onClick={handleDelete}
                >
                  <span>{t('setting.shops:editForm.delete')}</span>
                </Button>
              </PopoverContent>
            </Popover>
          </div>
          <div className="max-md:flex max-md:flex-col max-md:gap-3 md:hidden">
            <Button
              type="submit"
              size="lg"
              disabled={isUpdating || isDelivSlipIssueMethodUnavailable}
              className="w-full"
            >
              {isUpdating ? t('common:saving') : t('common:save')}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isUpdating}
              className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
              onClick={handleDelete}
            >
              {t('setting.shops:editForm.delete')}
            </Button>
          </div>
        </FeatureCardFooter>
      </FeatureCard>

      {deleteConfirmDialog.open && (
        <Dialog
          open={deleteConfirmDialog.open}
          onOpenChange={(open) => setDeleteConfirmDialog({ open })}
        >
          <DialogContent className="w-100 text-center" showCloseButton={true}>
            <div className="flex justify-center mb-4">
              <CautionCircleFilledIcon className="w-12 h-12 text-red-500" />
            </div>
            <DialogTitle>{t('setting.shops:deleteConfirm.title')}</DialogTitle>
            <p className="text-sm text-gray-600 mt-2 whitespace-pre-line">
              {t('setting.shops:deleteConfirm.message')}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full gap-4">
                <Button
                  className="w-1/2"
                  variant="outline"
                  onClick={() => setDeleteConfirmDialog({ open: false })}
                >
                  {t('setting.shops:deleteConfirm.cancel')}
                </Button>
                <Button
                  className="w-1/2"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? t('common:deleting') : t('setting.shops:deleteConfirm.confirm')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </form>
  );
};

export default ShopEditForm;
