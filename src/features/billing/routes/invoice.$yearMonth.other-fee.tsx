import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OtherFeeDetail from '../components/otherFeeDetail/OtherFeeDetail';

function OtherFeeDetailPage() {
  return (
    <BasePageDiv>
      <OtherFeeDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OtherFeeDetailPage);
