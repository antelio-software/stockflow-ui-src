import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveriesPage from '../deliveries/components';

function SettingsDeliveriesPage() {
  return (
    <BasePageDiv>
      <DeliveriesPage />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsDeliveriesPage);
