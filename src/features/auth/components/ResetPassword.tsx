import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Button, Input, Label, toast } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { type SubmitHandler, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import logoPath from '../../../assets/stockflowLogo.svg';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import { HintTooltipAuto } from '../../../shared/parts/HintTooltipByKey';
import type { ApiError } from '../../../utils/axiosUtil';
import { type ResetPasswordFormType, resetPasswordFormSchema } from '../form';
import { useAuthMutations } from '../hooks';

interface ResetPasswordFormProps {
  token: string;
  email: string;
}

export const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({ token, email }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { resetPassword, isResettingPassword } = useAuthMutations();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormType>({
    resolver: yupResolver(resetPasswordFormSchema(t)),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit: SubmitHandler<ResetPasswordFormType> = async (data) => {
    resetPassword(
      { token, password: data.password, email },
      {
        onSuccess: () => {
          toast.success(t('auth.reset-password:form.successMessage'));
          navigate({ to: PageDef[PageEnum.RESET_PASSWORD_COMPLETE].path });
        },
        onError: (error: ApiError) => {
          console.error('Reset password error:', error);
          toast.error(t('auth.reset-password:form.errorMessage'));
        },
      },
    );
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50 relative">
      {/* Left Content Area */}
      <div className="flex-1 flex flex-col justify-center items-start px-12 max-w-2xl">
        {/* Logo */}
        <div className="mt-6">
          <div className="flex justify-center mb-4">
            <img src={logoPath} alt="stockflow Logo" width={210} className="h-12" />
          </div>
        </div>

        {/* Content Area */}
        <div className="w-full">
          <h1 className="text-2xl font-bold my-2">
            <span className="inline-flex items-center gap-1">
              {t('auth.reset-password:title')}
              <HintTooltipAuto i18nKey="auth.reset-password:title" />
            </span>
          </h1>

          <form className="flex flex-col mt-12 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <Label htmlFor="email" className="text-base">
                <span className="inline-flex items-center gap-1">
                  {t('auth.reset-password:form.email.label')}
                  <HintTooltipAuto i18nKey="auth.reset-password:form.email.label" />
                </span>
              </Label>
              <Input
                className="bg-gray-200"
                disabled
                value={email}
                type="email"
                autoComplete="email"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('auth.reset-password:form.password.label')}
              </Label>
              <Input
                id="password"
                {...register('password')}
                type="password"
                autoComplete="new-password"
                placeholder={t('auth.reset-password:form.password.placeholder')}
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-base">
                <Badge size="sm" className="mr-1.5">
                  {t('common:required')}
                </Badge>
                {t('auth.reset-password:form.confirmPassword.label')}
              </Label>
              <Input
                id="confirmPassword"
                {...register('confirmPassword')}
                type="password"
                autoComplete="new-password"
                placeholder={t('auth.reset-password:form.confirmPassword.placeholder')}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-500">{errors.confirmPassword.message}</p>
              )}
            </div>

            <div className="mt-6">
              <Button type="submit" variant="default" size="lg" disabled={isResettingPassword}>
                {t('auth.reset-password:form.submit')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
