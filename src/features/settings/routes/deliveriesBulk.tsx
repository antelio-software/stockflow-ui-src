import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveriesBulkSection from '../deliveries/components/deliveriesBulk';

function SettingsDeliveriesBulkPage() {
  return (
    <BasePageDiv>
      <DeliveriesBulkSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveriesBulkPage);
