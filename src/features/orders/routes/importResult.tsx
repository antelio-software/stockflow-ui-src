import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { OrderImportResult } from '../components/orderImportResult';

function OrderImportResultPage() {
  return (
    <BasePageDiv>
      <OrderImportResult />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderImportResultPage);
