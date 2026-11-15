import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveryTimesCreateSection from '../deliveryTimes/components/deliveryTimesCreate';

function SettingsDeliveryTimesCreatePage() {
  return (
    <BasePageDiv>
      <DeliveryTimesCreateSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveryTimesCreatePage);
