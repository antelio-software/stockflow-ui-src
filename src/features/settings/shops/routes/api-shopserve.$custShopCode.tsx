import { useParams } from '@tanstack/react-router';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { ShopserveCredentialsForm } from '../components/api-settings/ShopserveCredentialsForm';
import { ApiSettingsLayout } from '../components/api-settings/layout/ApiSettingsLayout';

function ShopserveApiSettingsPage() {
  // @ts-ignore - see context
  const { custShopCode } = useParams({ strict: false }) as { custShopCode: string };

  return (
    <BasePageDiv>
      <ApiSettingsLayout custShopCode={custShopCode} ecSiteCode={EC_SITE_CODE.SHOP_SERVE}>
        {(props) => (
          <ShopserveCredentialsForm
            custShopCode={custShopCode}
            integrationSettings={props.integrationSettings}
          />
        )}
      </ApiSettingsLayout>
    </BasePageDiv>
  );
}

export default withErrorBoundary(ShopserveApiSettingsPage);
