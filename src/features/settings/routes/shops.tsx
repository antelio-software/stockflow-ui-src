import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ShopList from '../shops/components/ShopList';

function SettingsShopsPage() {
  return (
    <BasePageDiv>
      <ShopList />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsShopsPage);
