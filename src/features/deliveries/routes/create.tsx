import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { DeliveryCreate } from '../components/deliveryCreate';

function DeliveryCreatePage() {
  return (
    <BasePageDiv>
      <DeliveryCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(DeliveryCreatePage);
