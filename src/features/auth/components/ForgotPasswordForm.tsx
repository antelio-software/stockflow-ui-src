import { yupResolver } from '@hookform/resolvers/yup';
import {
  Badge,
  Button,
  CheckCircleFilledIcon,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
  Label,
} from '@acme/design-system';
import { type Dispatch, type SetStateAction, useState } from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { type ForgotPasswordFormType, forgotPasswordFormSchema } from '../form';
import { useAuthMutations } from '../hooks';

export function ForgotPasswordForm({ setTab }: { setTab: Dispatch<SetStateAction<string>> }) {
  const { t } = useTranslation();
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({
    open: false,
    message: '',
  });

  const { forgotPassword, isForgettingPassword } = useAuthMutations();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormType>({
    resolver: yupResolver(forgotPasswordFormSchema(t)),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit: SubmitHandler<ForgotPasswordFormType> = async (data) => {
    const { email } = data;
    forgotPassword(
      { email },
      {
        onSuccess: () => {
          setSuccessDialog({
            open: true,
            message: t('auth.forgot-password:form.successDialog.message'),
          });
        },
      },
    );
  };

  return (
    <>
      <form className="my-6 md:my-8 flex flex-col space-y-2" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <Label htmlFor="email-address" className="text-base">
            <Badge size="sm" className="mr-1.5">
              {t('common:required')}
            </Badge>
            {t('auth.forgot-password:form.email.label')}
          </Label>
          <Input
            id="email-address"
            {...register('email')}
            type="email"
            autoComplete="email"
            placeholder={t('auth.forgot-password:form.email.placeholder')}
          />
          {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
        </div>

        <div className="mt-6">
          <Button type="submit" variant="default" size="lg" disabled={isForgettingPassword}>
            {t('auth.forgot-password:form.submit')}
          </Button>
        </div>
      </form>
      {successDialog.open && (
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
            <DialogTitle>{t('auth.forgot-password:form.successDialog.title')}</DialogTitle>
            <p className="text-sm text-gray-600">
              {t('auth.forgot-password:form.successDialog.message')}
            </p>

            <DialogFooter className="mt-4 flex justify-center">
              <div className="flex justify-center w-full">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSuccessDialog({ open: false, message: '' });
                    setTab('signin');
                  }}
                >
                  {t('auth.forgot-password:form.successDialog.button')}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
