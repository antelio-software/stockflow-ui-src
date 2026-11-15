import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OrderTriggerCreate from '../orderTriggers/components/OrderTriggerCreate';

function SettingsOrderTriggersCreatePage() {
  return (
    <BasePageDiv>
      <OrderTriggerCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsOrderTriggersCreatePage);
