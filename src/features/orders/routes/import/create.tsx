import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { OrderImportCreate } from '../../components/orderImportCreate';

function OrderImportCreatePage() {
  return (
    <BasePageDiv>
      <OrderImportCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderImportCreatePage);
