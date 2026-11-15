import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { ItemMapCreate } from '../components/itemMapCreate';

function ItemMapCreatePage() {
  return (
    <BasePageDiv>
      <ItemMapCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ItemMapCreatePage);
