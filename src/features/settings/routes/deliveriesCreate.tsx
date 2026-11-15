import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveriesCreateSection from '../deliveries/components/deliveriesCreate';

function SettingsDeliveriesCreatePage() {
  return (
    <BasePageDiv>
      <DeliveriesCreateSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveriesCreatePage);
