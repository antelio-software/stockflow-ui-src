import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import InboundFeeDetail from '../components/inboundFeeDetail/InboundFeeDetail';

function InboundFeeDetailPage() {
  return (
    <BasePageDiv>
      <InboundFeeDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(InboundFeeDetailPage);
