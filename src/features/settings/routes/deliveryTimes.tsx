import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveryTimesPage from '../deliveryTimes/components';

function SettingsDeliveryTimesPage() {
  return (
    <BasePageDiv>
      <DeliveryTimesPage />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveryTimesPage);
