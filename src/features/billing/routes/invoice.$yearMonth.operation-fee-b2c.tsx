import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OperationFeeB2CDetail from '../components/operationFeeB2CDetail/OperationFeeB2CDetail';

function OperationFeeB2CDetailPage() {
  return (
    <BasePageDiv>
      <OperationFeeB2CDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OperationFeeB2CDetailPage);
