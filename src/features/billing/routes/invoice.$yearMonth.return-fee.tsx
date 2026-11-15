import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ReturnFeeDetail from '../components/returnFeeDetail/ReturnFeeDetail';

function ReturnFeeDetailPage() {
  return (
    <BasePageDiv>
      <ReturnFeeDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ReturnFeeDetailPage);
