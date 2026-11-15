import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { OrderImportHistory } from '../../components/orderImportHistory';

function OrderImportHistoryPage() {
  return (
    <BasePageDiv>
      <OrderImportHistory />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderImportHistoryPage);
