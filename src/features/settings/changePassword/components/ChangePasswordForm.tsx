import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
  toast,
} from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import type React from 'react';
import { useState } from 'react';
import { Controller, type Resolver, type SubmitHandler, useForm } from 'react-hook-form';
import { PageDef, PageEnum } from '../../../../shared/constants/pageDef';
import { useAuth, useAuthMutations } from '../../../auth/hooks';
import { useProfileQuery } from '../../profile/hooks';
import type { ChangePasswordFormValues } from '../dtos/dto';
import {
  type ChangePasswordFormProps,
  changePasswordSchema,
  defaultChangePasswordFormValues,
} from '../form';
import { useChangePasswordMutation } from '../hooks';

export const ChangePasswordFormFields: React.FC<ChangePasswordFormProps> = ({ formId }) => {
  const { mutateAsync: changePassword, isPending } = useChangePasswordMutation();
  const { forgotPassword, isForgettingPassword } = useAuthMutations();
  const { logout } = useAuth();
  const { data: profileData } = useProfileQuery();
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  const { control, handleSubmit, reset } = useForm<ChangePasswordFormValues>({
    resolver: yupResolver(changePasswordSchema(t)) as Resolver<ChangePasswordFormValues>,
    defaultValues: defaultChangePasswordFormValues,
    mode: 'onChange',
  });

  const onSubmit: SubmitHandler<ChangePasswordFormValues> = async (values) => {
    if (isPending) return;
    try {
      await changePassword(values);
      reset(defaultChangePasswordFormValues);
    } catch {
      // Errors are handled in useChangePasswordMutation.
    }
  };

  const onInvalid = () => {
    toast.error(t('setting.change-password:form.validationErrorMessage'));
  };

  const handleResetPassword = () => {
    const email = profileData?.eMail;
    if (!email) {
      toast.error(t('setting.change-password:form.resetDialog.emailMissing'));
      return;
    }

    forgotPassword(
      { email },
      {
        onSuccess: () => {
          setIsResetDialogOpen(false);
          setIsLoggingOut(true);
          logout().finally(() => {
            setIsLoggingOut(false);
            navigate({ to: PageDef[PageEnum.LOGIN].path });
          });
        },
      },
    );
  };

  const isResetBusy = isForgettingPassword || isLoggingOut;

  return (
    <form
      id={formId}
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      className="flex flex-col"
      aria-busy={isPending}
    >
      <div className="space-y-4">
        <Controller
          name="currentPassword"
          control={control}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label htmlFor="currentPassword" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.change-password:form.currentPassword.label')}
              </Label>
              <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:gap-3">
                <Input
                  aria-invalid={!!fieldState.error}
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  {...field}
                  className="w-full md:flex-1"
                  placeholder={t('setting.change-password:form.currentPassword.placeholder')}
                  disabled={isPending}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="text-[11px] font-medium text-gray-500 border border-gray-200 px-2 py-1"
                  disabled={isPending || isResetBusy}
                  onClick={() => setIsResetDialogOpen(true)}
                >
                  {t('setting.change-password:form.currentPassword.forgot')}
                </Button>
              </div>
              <p className="text-sm text-gray-500">
                {t('setting.change-password:form.currentPassword.description')}
              </p>
              {fieldState.error && (
                <p className="text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        <Controller
          name="newPassword"
          control={control}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.change-password:form.newPassword.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="newPassword"
                type="password"
                autoComplete="new-password"
                {...field}
                placeholder={t('setting.change-password:form.newPassword.placeholder')}
                disabled={isPending}
              />
              <p className="text-sm text-gray-500 whitespace-pre-line">
                {t('setting.change-password:form.newPassword.description')}
              </p>
              {fieldState.error && (
                <p className="text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />

        <Controller
          name="confirmPassword"
          control={control}
          render={({ field, fieldState }) => (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('setting.change-password:form.confirmPassword.label')}
              </Label>
              <Input
                aria-invalid={!!fieldState.error}
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...field}
                placeholder={t('setting.change-password:form.confirmPassword.placeholder')}
                disabled={isPending}
              />
              {fieldState.error && (
                <p className="text-sm text-red-500">{fieldState.error.message}</p>
              )}
            </div>
          )}
        />
      </div>
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent className="text-center" showCloseButton={false}>
          <DialogTitle>{t('setting.change-password:form.resetDialog.title')}</DialogTitle>
          <p className="text-sm text-gray-600">
            {t('setting.change-password:form.resetDialog.message')}
          </p>
          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full gap-3">
              <Button
                variant="outline"
                onClick={() => setIsResetDialogOpen(false)}
                disabled={isResetBusy}
              >
                {t('setting.change-password:form.resetDialog.cancel')}
              </Button>
              <Button variant="destructive" onClick={handleResetPassword} disabled={isResetBusy}>
                {t('setting.change-password:form.resetDialog.confirm')}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
};
