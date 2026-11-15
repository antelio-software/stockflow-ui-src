import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ArrivalCreate from '../components/arrivalCreate';

function ArrivalsCreatePage() {
  return <ArrivalCreate />;
}

export default withErrorBoundary(ArrivalsCreatePage);
