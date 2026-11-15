import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ResetPasswordComplete from '../components/ResetPasswordComplete';

function ResetPasswordCompletePage() {
  return <ResetPasswordComplete />;
}

export default withErrorBoundary(ResetPasswordCompletePage);
