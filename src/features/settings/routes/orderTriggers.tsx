import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OrderTriggerList from '../orderTriggers/components/OrderTriggerList';

function SettingsOrderTriggersPage() {
  return (
    <BasePageDiv>
      <OrderTriggerList />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsOrderTriggersPage);
