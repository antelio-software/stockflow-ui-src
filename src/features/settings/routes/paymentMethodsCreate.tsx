import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import PaymentMethodsCreateSection from '../paymentMethods/components/paymentMethodsCreate';

function SettingsPaymentMethodsCreatePage() {
  return (
    <BasePageDiv>
      <PaymentMethodsCreateSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsPaymentMethodsCreatePage);
