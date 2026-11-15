import { yupResolver } from '@hookform/resolvers/yup';
import { AnchorTabs, Button, toast } from '@acme/design-system';
import { t } from 'i18next';
import type React from 'react';
import { useEffect } from 'react';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { JP_PREFECTURES } from '../../../../shared/constants/ui';
import { FeatureCard, FeatureCardFooter } from '../../../../shared/layout/components/FeatureCard';
import Loading from '../../../../shared/layout/components/Loading';
import type { ApiError } from '../../../../utils/axiosUtil';
import { useAuthStore } from '../../../auth/store';
import type { InternalGetAccountSettingsResponseDto } from '../dto';
import { type ProfileFormType, profileFormSchema } from '../form';
import { useProfileMutation, useProfileQuery } from '../hooks';
import { AccountInfoSection } from './AccountInfoSection';
import { AccountSwitchingSection } from './AccountSwitchingSection';
import { FeatureSettingsSection } from './FeatureSettingsSection';

const PROFILE_SECTION_IDS = {
  ACCOUNT_SWITCHING: 'account-switching',
  ACCOUNT_INFO: 'account-info',
  FEATURE_SETTINGS: 'feature-settings',
} as const;

const mapAccountSettingsToForm = (
  dto: InternalGetAccountSettingsResponseDto,
  companyCode: string,
  companyName: string,
): ProfileFormType => {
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

  return {
    currentAccount: `${dto.companyCode} ${dto.companyName || companyName}`,
    companyName: dto.companyName || companyName || '',
    companyCode: dto.companyCode || companyCode || '',
    companyNamePhonetic: dto.phonetic || '',
    billingName: dto.companyInvoiceName || '',
    postalCode: dto.zipCode || '',
    prefecture: normalizePrefecture(dto.prefName),
    address1: dto.address1 || '',
    address2: dto.address2 || '',
    phoneNumber: dto.phone || '',
    email: dto.eMail || '',
    deliveryManageFlag: dto.deliveryManageFlag || false,
  };
};

export const ProfileSettings: React.FC = () => {
  const { companyCode, companyName, allianceNo, switchCompany } = useAuthStore();
  const { data: profileDataResponse, isLoading, isError } = useProfileQuery();
  const { mutate: updateProfile, isPending: isUpdating } = useProfileMutation();

  const originalData = profileDataResponse || undefined;

  const { control, handleSubmit, reset, setValue } = useForm<ProfileFormType>({
    resolver: yupResolver(profileFormSchema(t)) as Resolver<ProfileFormType>,
    defaultValues: {
      currentAccount: `${companyCode} ${companyName}`,
      companyName: companyName || '',
      companyCode: companyCode || '',
      companyNamePhonetic: '',
      billingName: '',
      postalCode: '',
      prefecture: '',
      address1: '',
      address2: '',
      phoneNumber: '',
      email: '',
      deliveryManageFlag: false,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (profileDataResponse) {
      const formData = mapAccountSettingsToForm(
        profileDataResponse,
        companyCode || '',
        companyName || '',
      );
      reset(formData);
    } else if (companyName || companyCode) {
      // Fallback to auth store if profile data is not available yet
      reset({
        currentAccount: `${companyCode} ${companyName}`,
        companyName: companyName || '',
        companyCode: companyCode || '',
        companyNamePhonetic: '',
        billingName: '',
        postalCode: '',
        prefecture: '',
        address1: '',
        address2: '',
        phoneNumber: '',
        email: '',
        deliveryManageFlag: false,
      });
    }
  }, [profileDataResponse, companyName, companyCode, reset]);

  const tabs = [
    {
      label: t('setting.profile:tabs.accountSwitching'),
      targetId: PROFILE_SECTION_IDS.ACCOUNT_SWITCHING,
    },
    {
      label: t('setting.profile:tabs.accountInfo'),
      targetId: PROFILE_SECTION_IDS.ACCOUNT_INFO,
    },
    {
      label: t('setting.profile:tabs.featureSettings'),
      targetId: PROFILE_SECTION_IDS.FEATURE_SETTINGS,
    },
  ];

  const onSubmit: SubmitHandler<ProfileFormType> = (data) => {
    if (!originalData) {
      toast.error(t('setting.profile:form.errorMessage') || 'Account settings data is not loaded');
      return;
    }

    updateProfile(
      {
        formData: data,
        originalData,
      },
      {
        onSuccess: () => {
          toast.success(t('setting.profile:form.successMessage'));
          switchCompany(data.companyCode, data.companyName, allianceNo);
          reset(data);
        },
        onError: (error: ApiError) => {
          toast.error(error.message || t('setting.profile:form.errorMessage'));
        },
      },
    );
  };

  const onError = (errors: unknown) => {
    // Handle form validation errors
    console.error('Form validation errors:', errors);
    const errorMessages = Object.values(errors as Record<string, { message?: string }>)
      .map((error) => error?.message)
      .filter(Boolean);

    if (errorMessages.length > 0) {
      toast.error(errorMessages[0] || t('setting.profile:form.errorMessage'));
    } else {
      toast.error(t('setting.profile:form.errorMessage') || 'Please check the form for errors');
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-600">{t('setting.profile:error.loadFailed')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onError)} className="max-md:mb-24">
      <FeatureCard className="max-md:mx-0">
        <div className="flex flex-col gap-1 p-6 max-md:p-4">
          <div className="max-md:-mx-4 max-md:overflow-x-auto max-md:px-4 md:hidden">
            <AnchorTabs
              className="pt-0 border-gray-200 space-x-2 max-md:min-w-max max-md:whitespace-nowrap max-md:[&>*]:flex-none [&_a]:!px-2 [&_a]:!pb-2 [&_a[data-state=active]]:font-semibold"
              items={tabs}
              scrollOffset={40}
            />
          </div>
          <div className="max-md:hidden sticky top-0 z-40 bg-white border-b border-gray-200">
            <AnchorTabs
              className="pt-0 border-gray-200 space-x-2 [&_a]:!px-2 [&_a]:!pb-2 [&_a[data-state=active]]:font-semibold"
              items={tabs}
              scrollOffset={40}
            />
          </div>

          {/* Account Switching Section */}
          <div id={PROFILE_SECTION_IDS.ACCOUNT_SWITCHING} className="pt-1">
            <AccountSwitchingSection companyCode={companyCode || ''} />
          </div>

          <div className="border-t border-gray-200" />

          {/* Account Information Section */}
          <div id={PROFILE_SECTION_IDS.ACCOUNT_INFO} className="pt-1">
            <AccountInfoSection control={control} setValue={setValue} />
          </div>

          <div className="border-t border-gray-200" />

          {/* Feature Settings Section */}
          <div id={PROFILE_SECTION_IDS.FEATURE_SETTINGS} className="pt-1">
            <FeatureSettingsSection control={control} />
          </div>
        </div>
        <FeatureCardFooter className="mt-0 justify-end border-t border-gray-200 bg-white px-6 py-4 max-md:flex-col max-md:gap-3 max-md:px-4 max-md:py-4">
          <Button type="submit" size="lg" disabled={isUpdating} className="max-md:w-full">
            {isUpdating ? t('common:saving') : t('setting.profile:form.submitButton')}
          </Button>
        </FeatureCardFooter>
      </FeatureCard>
    </form>
  );
};
