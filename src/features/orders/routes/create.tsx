import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { OrderCreate } from '../components/orderCreate';

function OrderCreatePage() {
  return (
    <BasePageDiv>
      <OrderCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderCreatePage);
