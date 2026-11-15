import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import ShopCreateForm from '../components/ShopCreateForm';

function ShopCreatePage() {
  return (
    <BasePageDiv>
      <ShopCreateForm />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ShopCreatePage);
