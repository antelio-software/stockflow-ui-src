import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OperationFeeB2BDetail from '../components/operationFeeB2BDetail/OperationFeeB2BDetail';

function OperationFeeB2BDetailPage() {
  return (
    <BasePageDiv>
      <OperationFeeB2BDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OperationFeeB2BDetailPage);
