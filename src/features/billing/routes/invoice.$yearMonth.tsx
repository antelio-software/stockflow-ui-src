import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import InvoiceDetail from '../components/invoiceDetail';

function InvoiceDetailPage() {
  return (
    <BasePageDiv>
      <InvoiceDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(InvoiceDetailPage);
