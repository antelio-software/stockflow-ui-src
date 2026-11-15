import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { OnDeliveryList } from '../components/onDeliveryList';

function BillingOnDeliveryPage() {
  return (
    <BasePageDiv>
      <OnDeliveryList />
    </BasePageDiv>
  );
}

export default withErrorBoundary(BillingOnDeliveryPage);
