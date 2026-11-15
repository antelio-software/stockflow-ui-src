import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  WarningFilledIcon,
} from '@acme/design-system';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { type SigninFormType, signinFormSchema } from '../form';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import {
  BASE_URL,
  COMPANY_SUSPENDED_ERROR_ID,
  getErrorIdFromApiError,
} from '../../../utils/axiosUtil';
import type { ApiError } from '../../../utils/axiosUtil';
import { useAuthMutations } from '../hooks';
import { normalizeReturnToPath } from '../returnTo';
import { useAuthStore } from '../store';

export function SigninForm() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const checkSession = useAuthStore((state) => state.checkSession);
  const [errorDialog, setErrorDialog] = useState<{ open: boolean; title: string; message: string }>(
    {
      open: false,
      title: '',
      message: '',
    },
  );
  const { signin, isSigningIn } = useAuthMutations();
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { returnTo?: string; suspended?: string };
  const returnTo = normalizeReturnToPath(search.returnTo);

  useEffect(() => {
    if (search.suspended !== 'true') {
      return;
    }

    setErrorDialog({
      open: true,
      title: t('auth.signin:form.error.companySuspended.title'),
      message: t('auth.signin:form.error.companySuspended.message'),
    });
  }, [search.suspended, t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SigninFormType>({
    resolver: yupResolver(signinFormSchema(t)),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit: SubmitHandler<SigninFormType> = async (data) => {
    const { email, password } = data;
    signin(
      { email, password },
      {
        onSuccess: async () => {
          const isCheckedSession = await checkSession();
          if (!isCheckedSession) {
            setErrorDialog({
              open: true,
              title: t('auth.signin:form.error.invalidGrant.title'),
              message: t('auth.signin:form.error.invalidGrant.message'),
            });
            return;
          }
          queryClient.clear();
          const opsBaseUrl = BASE_URL.replace(/\/internal-ui$/, '/ops');
          fetch(`${opsBaseUrl}/ui-access-log`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-ops-token': import.meta.env.VITE_OPS_API_TOKEN ?? '',
            },
            body: JSON.stringify({
              companyCode: useAuthStore.getState().companyCode,
              uiVersion: 'new',
            }),
          }).catch(() => {});
          if (returnTo != null) {
            window.location.assign(returnTo);
            return;
          }
          navigate({ to: PageDef[PageEnum.DASHBOARD].path, replace: true });
        },
        onError: (error: ApiError) => {
          const errorId = getErrorIdFromApiError(error);
          if (errorId === COMPANY_SUSPENDED_ERROR_ID) {
            setErrorDialog({
              open: true,
              title: t('auth.signin:form.error.companySuspended.title'),
              message: t('auth.signin:form.error.companySuspended.message'),
            });
          } else {
            setErrorDialog({
              open: true,
              title: t('auth.signin:form.error.default.title'),
              message: t('auth.signin:form.error.default.message'),
            });
          }
        },
      },
    );
  };

  return (
    <>
      <form
        className="flex flex-col space-y-2 md:space-y-4 my-6 md:my-8 w-full min-w-0 max-w-full"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="w-full">
          <Label htmlFor="email-address" className="text-base">
            <Badge size="sm" className="mr-1.5">
              {t('common:required')}
            </Badge>
            {t('auth.signin:form.email.label')}
          </Label>
          <Input
            id="email-address"
            className="w-full"
            {...register('email')}
            type="email"
            autoComplete="email"
            placeholder={t('auth.signin:form.email.placeholder')}
          />
          {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
        </div>
        <div className="w-full">
          <Label htmlFor="password" className="text-base">
            <Badge size="sm" className="mr-1.5">
              {t('common:required')}
            </Badge>
            {t('auth.signin:form.password.label')}
          </Label>
          <Input
            id="password"
            className="w-full"
            {...register('password')}
            type="password"
            autoComplete="current-password"
            placeholder={t('auth.signin:form.password.placeholder')}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
          )}
        </div>

        <div className="mt-6">
          <Button type="submit" variant="default" size="lg" disabled={isSigningIn}>
            {t('auth.signin:form.submit')}
          </Button>
        </div>
      </form>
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
