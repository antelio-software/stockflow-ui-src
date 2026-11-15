import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { ItemUpdate } from '../components/itemUpdate';

function ItemUpdatePage() {
  return (
    <BasePageDiv>
      <ItemUpdate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ItemUpdatePage);
