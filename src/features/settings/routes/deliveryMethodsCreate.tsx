import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveryMethodsCreateSection from '../deliveryMethods/components/deliveryMethodsCreate';

function SettingsDeliveryMethodsCreatePage() {
  return (
    <BasePageDiv>
      <DeliveryMethodsCreateSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveryMethodsCreatePage);
