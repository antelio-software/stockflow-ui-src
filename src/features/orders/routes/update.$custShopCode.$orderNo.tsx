import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { OrderUpdate } from '../components/orderUpdate';

function OrderUpdatePage() {
  return (
    <BasePageDiv>
      <OrderUpdate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderUpdatePage);
