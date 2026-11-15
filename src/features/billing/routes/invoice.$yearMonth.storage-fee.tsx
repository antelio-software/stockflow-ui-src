import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import StorageFeeDetail from '../components/storageFeeDetail/StorageFeeDetail';

function StorageFeeDetailPage() {
  return (
    <BasePageDiv>
      <StorageFeeDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(StorageFeeDetailPage);
