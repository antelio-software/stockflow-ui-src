import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { DeliveryImportCreate } from '../../components/deliveryImportCreate';

function DeliveryImportCreatePage() {
  return (
    <BasePageDiv>
      <DeliveryImportCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(DeliveryImportCreatePage);
