import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CheckCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  WarningFilledIcon,
} from '@acme/design-system';
import { type Dispatch, type SetStateAction, useState } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { type SignupFormType, signupFormSchema } from '../form';
import { useAuthMutations } from '../hooks';

import { useTranslation } from 'react-i18next';
import { HintTooltipAuto } from '../../../shared/parts/HintTooltipByKey';

export function SignupForm({ setTab }: { setTab: Dispatch<SetStateAction<string>> }) {
  const { t } = useTranslation();
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });
  const [errorDialog, setErrorDialog] = useState<{ open: boolean; title: string; message: string }>(
    {
      open: false,
      title: '',
      message: '',
    },
  );
  const { signup, isSigningUp } = useAuthMutations();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormType>({
    resolver: yupResolver(signupFormSchema(t)),
    defaultValues: {
      companyName: '',
      companyCode: '',
      email: '',
      password: '',
    },
  });

  const onSubmit: SubmitHandler<SignupFormType> = async (data) => {
    const { email, password, companyCode, companyName } = data;
    signup(
      { companyCode, companyName, email, password },
      {
        onSuccess: () => {
          setSuccessDialog({
            open: true,
            message: t('auth.signup:form.successDialog.message'),
          });
        },
        onError: () => {
          setErrorDialog({
            open: true,
            title: t('auth.signup:form.errorDialog.title'),
            message: t('auth.signup:form.errorDialog.message'),
          });
          return;
        },
      },
    );
  };

  return (
    <>
      <div className="mt-2 rounded-md border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900">
        {t('auth.signup:inquiryPrefix')}
        <a
          href="https://stockflow.example/inquiry"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline underline-offset-2"
        >
          {t('auth.signup:inquiryLinkLabel')}
        </a>
        {t('auth.signup:inquirySuffix')}
      </div>

      <form className="flex flex-col space-y-2 my-6 md:my-8" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <Label htmlFor="company-name" className="text-base">
            <span className="inline-flex items-center gap-1">
              {t('auth.signup:form.companyName.label')}
              <HintTooltipAuto i18nKey="auth.signup:form.companyName.label" />
            </span>
          </Label>
          <Input
            id="company-name"
            {...register('companyName')}
            type="text"
            placeholder={t('auth.signup:form.companyName.placeholder')}
          />
          {errors.companyName && (
            <p className="mt-1 text-sm text-red-500">{errors.companyName.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="company-code" className="text-base">
            {t('auth.signup:form.companyCode.label')}
          </Label>
          <Input
            id="company-code"
            {...register('companyCode')}
            type="text"
            placeholder={t('auth.signup:form.companyCode.placeholder')}
          />
          {errors.companyCode && (
            <p className="mt-1 text-sm text-red-500">{errors.companyCode.message}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">{t('auth.signup:form.companyCode.example')}</p>
        </div>

        <div className="my-4">
          <div className="border-t border-gray-300" />
        </div>

        <div>
          <Label htmlFor="email-address" className="text-base">
            <Badge size="sm" className="mr-1.5">
              {t('common:required')}
            </Badge>
            {t('auth.signup:form.email.label')}
          </Label>
          <Input
            id="email-address"
            {...register('email')}
            type="email"
            autoComplete="email"
            placeholder={t('auth.signup:form.email.placeholder')}
          />
          {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
        </div>
        <div>
          <Label htmlFor="password" className="text-base">
            <Badge size="sm" className="mr-1.5">
              {t('common:required')}
            </Badge>
            {t('auth.signup:form.password.label')}
          </Label>
          <Input
            id="password"
            {...register('password')}
            type="password"
            autoComplete="current-password"
            placeholder={t('auth.signup:form.password.placeholder')}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>
        <div>
          <Label htmlFor="confirm-password" className="text-base">
            <Badge size="sm" className="mr-1.5">
              {t('common:required')}
            </Badge>
            {t('auth.signup:form.confirmPassword.label')}
          </Label>
          <Input
            id="confirm-password"
            {...register('confirmPassword')}
            type="password"
            autoComplete="new-password"
            placeholder={t('auth.signup:form.confirmPassword.placeholder')}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        <div className="mt-6">
          <Button type="submit" variant="default" size="lg" disabled={isSigningUp}>
            {t('auth.signup:form.submit')}
          </Button>
        </div>
      </form>
      <Dialog
        open={successDialog.open}
        onOpenChange={() =>
          setSuccessDialog({
            open: false,
            message: '',
          })
        }
      >
        <DialogContent className="text-center" showCloseButton={false}>
          <div className="flex justify-center mb-4">
            <CheckCircleFilledIcon className="w-12 h-12 text-green-500" />
          </div>
          <DialogTitle>{t('auth.signup:form.successDialog.title')}</DialogTitle>
          <p className="text-sm text-gray-600">{t('auth.signup:form.successDialog.message')}</p>

          <DialogFooter className="mt-4 flex justify-center">
            <div className="flex justify-center w-full">
              <Button
                variant="outline"
                onClick={() => {
                  setSuccessDialog({ open: false, message: '' });
                  setTab('signin');
                }}
              >
                {t('auth.signup:form.successDialog.button')}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={errorDialog.open}
        onOpenChange={(open) => setErrorDialog({ ...errorDialog, open })}
      >
        <DialogContent
          className="w-100 flex flex-col items-center justify-center text-center"
          showCloseButton={false}
        >
          <div className="flex justify-center mb-4">
            <WarningFilledIcon className="w-12 h-12 text-yellow-500" />
          </div>
          <DialogHeader>
            <DialogTitle>{errorDialog.title}</DialogTitle>
          </DialogHeader>
          <DialogDescription className="my-2 px-4 md:px-16">
            {errorDialog.message}
          </DialogDescription>
          <Button
            onClick={() => setErrorDialog({ open: false, title: '', message: '' })}
            variant="outline"
            className="w-20 mt-4"
          >
            {t('auth.signin:form.error.dialogButton')}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
