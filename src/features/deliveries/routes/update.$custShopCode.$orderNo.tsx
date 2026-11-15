import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import DeliveryInstructionDetail from '../components/deliveryInstructionDetail';

function DeliveryInstructionDetailPage() {
  return (
    <BasePageDiv>
      <DeliveryInstructionDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(DeliveryInstructionDetailPage);
