import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OrderShipped from '../components/orderShipped';

function OrderShippedDetailPage() {
  return (
    <BasePageDiv>
      <OrderShipped />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderShippedDetailPage);
