import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OnDeliveryDetail from '../components/onDeliveryDetail/OnDeliveryDetail';

function OnDeliveryDetailPage() {
  return (
    <BasePageDiv>
      <OnDeliveryDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OnDeliveryDetailPage);
