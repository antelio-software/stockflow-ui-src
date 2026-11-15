import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import OrderTriggerEdit from '../orderTriggers/components/OrderTriggerEdit';

function SettingsOrderTriggerEditPage() {
  return (
    <BasePageDiv>
      <OrderTriggerEdit />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsOrderTriggerEditPage);
