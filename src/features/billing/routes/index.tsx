import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { InvoiceList } from '../components/invoiceList';

function BillingsIndexPage() {
  return (
    <BasePageDiv>
      <InvoiceList />
    </BasePageDiv>
  );
}

export default withErrorBoundary(BillingsIndexPage);
