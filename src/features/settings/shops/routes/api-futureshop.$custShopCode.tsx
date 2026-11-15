import { useParams } from '@tanstack/react-router';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { FutureShopCredentialsForm } from '../components/api-settings/FutureShopCredentialsForm';
import { ApiSettingsLayout } from '../components/api-settings/layout/ApiSettingsLayout';

function FutureShopApiSettingsPage() {
  // @ts-ignore - see context
  const { custShopCode } = useParams({ strict: false }) as { custShopCode: string };

  return (
    <BasePageDiv>
      <ApiSettingsLayout custShopCode={custShopCode} ecSiteCode={EC_SITE_CODE.FUTURESHOP}>
        {(props) => (
          <FutureShopCredentialsForm
            custShopCode={custShopCode}
            integrationSettings={props.integrationSettings}
          />
        )}
      </ApiSettingsLayout>
    </BasePageDiv>
  );
}

export default withErrorBoundary(FutureShopApiSettingsPage);
