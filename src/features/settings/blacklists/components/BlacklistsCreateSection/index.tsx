import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  NavigatePreviousIcon,
  Tabs,
  TabsContent,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../../shared/constants/pageDef';
import {
  FeatureCard,
  FeatureCardFooter,
} from '../../../../../shared/layout/components/FeatureCard';
import { getErrorMessage } from '../../../../../utils/axiosUtil';
import {
  type BlacklistCreateFormType,
  blacklistCreateFormSchema,
  defaultBlacklistCreateFormValues,
} from '../../form';
import { useCreateBlacklistMutation } from '../../hooks';
import { BlacklistsTabsList } from '../BlacklistsTabsList';
import { BlacklistsCreateForm } from './BlacklistsCreateForm';

interface BlacklistsCreateSectionProps {
  onBack?: () => void;
}

const BlacklistsCreateSection: React.FC<BlacklistsCreateSectionProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const placeholder = t('setting.blacklists:newForm.placeholder');
  const { mutateAsync: createBlacklist, isPending } = useCreateBlacklistMutation();
  const { control, handleSubmit, reset, setError, clearErrors } = useForm<BlacklistCreateFormType>({
    resolver: yupResolver(blacklistCreateFormSchema(t)) as Resolver<BlacklistCreateFormType>,
    defaultValues: defaultBlacklistCreateFormValues,
    mode: 'onChange',
  });

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS].path });
    }
  };

  const applyServerErrors = (errors: unknown, fallbackMessage: string) => {
    const fieldNames = ['name', 'address', 'phone', 'email'] as const;
    type FieldName = (typeof fieldNames)[number];
    let hasFieldErrors = false;

    const setFieldError = (field: FieldName, message: string) => {
      if (!message) return;
      setError(field, { type: 'server', message });
      hasFieldErrors = true;
    };

    if (Array.isArray(errors)) {
      for (const errorItem of errors) {
        if (!errorItem || typeof errorItem !== 'object') continue;
        const rawField =
          (errorItem as { field?: unknown }).field ??
          (errorItem as { key?: unknown }).key ??
          (errorItem as { name?: unknown }).name;
        const rawMessage =
          (errorItem as { message?: unknown }).message ??
          (errorItem as { error?: { message?: unknown } }).error?.message;
        if (typeof rawField === 'string' && fieldNames.includes(rawField as FieldName)) {
          setFieldError(rawField as FieldName, String(rawMessage ?? ''));
        }
      }
    } else if (errors && typeof errors === 'object') {
      for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
        if (!fieldNames.includes(key as FieldName)) continue;
        const message = Array.isArray(value) ? value[0] : value;
        if (message) {
          setFieldError(key as FieldName, String(message));
        }
      }
    }

    if (!hasFieldErrors && fallbackMessage) {
      for (const field of fieldNames) {
        setFieldError(field, fallbackMessage);
      }
    }
  };

  const onSubmit: SubmitHandler<BlacklistCreateFormType> = async (data) => {
    clearErrors();
    const normalized = {
      name: (data.name ?? '').trim(),
      address: (data.address ?? '').trim(),
      phone: (data.phone ?? '').trim(),
      email: (data.email ?? '').trim(),
    };
    const hasAnyValue =
      normalized.name.length > 0 ||
      normalized.address.length > 0 ||
      normalized.phone.length > 0 ||
      normalized.email.length > 0;
    if (!hasAnyValue) {
      toast.error(t('setting.blacklists:newForm.toast.anyRequired'));
      return;
    }
    try {
      await createBlacklist({
        name: normalized.name,
        address: normalized.address,
        phone: normalized.phone,
        eMail: normalized.email,
      });
      toast.success(t('setting.blacklists:newForm.success'));
      reset(defaultBlacklistCreateFormValues);
    } catch (error) {
      const fallbackMessage = getErrorMessage(
        error,
        t('setting.blacklists:newForm.error.saveFailed'),
      );
      const serverErrors = (error as { errors?: unknown }).errors;
      applyServerErrors(serverErrors, fallbackMessage);
      return;
    }
    handleBack();
  };

  const onError = (errors: unknown) => {
    const rootMessage = (errors as { root?: { message?: string } })?.root?.message;
    const fieldMessage = Object.values(errors as Record<string, { message?: string }>)
      .map((error) => error?.message)
      .filter((message): message is string => Boolean(message));
    const messages = [rootMessage, ...fieldMessage].filter((message): message is string =>
      Boolean(message),
    );
    const anyRequiredMessage = t('setting.blacklists:newForm.toast.anyRequired');
    if (messages.some((message) => message === anyRequiredMessage)) {
      toast.error(anyRequiredMessage);
      return;
    }
    if (messages.length > 0) {
      toast.error(t('setting.blacklists:newForm.error.saveFailed'));
    }
  };

  const handleChangeTab = (value: string) => {
    if (value === 'list') {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS].path });
      return;
    }
    if (value === 'bulk') {
      navigate({ to: PageDef[PageEnum.SETTINGS_BLACKLISTS_BULK].path });
    }
  };

  return (
    <Tabs value="new" onValueChange={handleChangeTab}>
      <form onSubmit={handleSubmit(onSubmit, onError)} noValidate className="max-md:mb-24">
        <FeatureCard className="max-md:mx-0">
          <div className="p-6 max-md:p-4 flex flex-col gap-6 max-md:gap-4">
            <BlacklistsTabsList active="new" />

            <TabsContent value="new" className="mt-6 max-md:mt-4">
              <BlacklistsCreateForm control={control} placeholder={placeholder} />
            </TabsContent>
          </div>
          <FeatureCardFooter className="mt-0 justify-between gap-3 border-t border-gray-200 bg-white p-4 max-md:flex-col">
            <Button
              variant="outline"
              type="button"
              onClick={handleBack}
              className="font-semibold text-gray-600 max-md:w-full"
            >
              <NavigatePreviousIcon />
              {t('setting.blacklists:newForm.back')}
            </Button>
            <Button type="submit" size="lg" disabled={isPending} className="max-md:w-full">
              {t('setting.blacklists:newForm.submit')}
            </Button>
          </FeatureCardFooter>
        </FeatureCard>
      </form>
    </Tabs>
  );
};

export default BlacklistsCreateSection;
