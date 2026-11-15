import { toast } from '@acme/design-system';
import { Navigate, useSearch } from '@tanstack/react-router';
import { t } from 'i18next';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { ResetPasswordForm } from '../components/ResetPassword';

function ResetPasswordPage() {
  const search = useSearch({ strict: false });
  const { token, email } = search as { token?: string; email?: string };

  if (!token || !email) {
    toast.error(t('auth.reset-password:linkErrorMessage'));
    return <Navigate to={PageDef[PageEnum.LOGIN].path} replace />;
  }

  return <ResetPasswordForm token={token} email={email} />;
}

export default withErrorBoundary(ResetPasswordPage);
