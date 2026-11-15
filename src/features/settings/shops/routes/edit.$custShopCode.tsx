import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import ShopEditForm from '../components/ShopEditForm';

function ShopEditPage() {
  return (
    <BasePageDiv>
      <ShopEditForm />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ShopEditPage);
