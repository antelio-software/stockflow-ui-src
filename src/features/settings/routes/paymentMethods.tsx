import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import PaymentMethodsPage from '../paymentMethods/components';

function SettingsPaymentMethodsPage() {
  return (
    <BasePageDiv>
      <PaymentMethodsPage />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsPaymentMethodsPage);
