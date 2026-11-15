import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ArrivalHistoryDetail from '../components/arrivalHistoryDetail';

function ArrivalsHistoryDetailPage() {
  return (
    <BasePageDiv>
      <ArrivalHistoryDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ArrivalsHistoryDetailPage);
