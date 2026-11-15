import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { ArrivalImportCreate } from '../components/arrivalImportCreate';

function ArrivalImportCreatePage() {
  return (
    <BasePageDiv>
      <ArrivalImportCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ArrivalImportCreatePage);
