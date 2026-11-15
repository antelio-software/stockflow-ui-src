import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { ItemCreate } from '../components/itemCreate';

function ItemCreatePage() {
  return (
    <BasePageDiv>
      <ItemCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ItemCreatePage);
