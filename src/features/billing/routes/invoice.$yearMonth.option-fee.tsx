import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OptionFeeDetail from '../components/optionFeeDetail/OptionFeeDetail';

function OptionFeeDetailPage() {
  return (
    <BasePageDiv>
      <OptionFeeDetail />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OptionFeeDetailPage);
