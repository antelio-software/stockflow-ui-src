import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ArrivalPlanUpdate from '../components/arrivalPlanUpdate';

function ArrivalsPlanUpdatePage() {
  return <ArrivalPlanUpdate />;
}

export default withErrorBoundary(ArrivalsPlanUpdatePage);
