import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveriesEditSection from '../deliveries/components/deliveriesEdit';

function SettingsDeliveriesEditPage() {
  return (
    <BasePageDiv>
      <DeliveriesEditSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveriesEditPage);
