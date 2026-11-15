import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveryMethodsPage from '../deliveryMethods/components';

function SettingsDeliveryMethodsPage() {
  return (
    <BasePageDiv>
      <DeliveryMethodsPage />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveryMethodsPage);
