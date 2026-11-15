import { useParams } from '@tanstack/react-router';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { NextEngineCredentialsForm } from '../components/api-settings/NextEngineCredentialsForm';
import { ApiSettingsLayout } from '../components/api-settings/layout/ApiSettingsLayout';

function NextEngineApiSettingsPage() {
  // @ts-ignore - see context
  const { custShopCode } = useParams({ strict: false }) as { custShopCode: string };

  return (
    <BasePageDiv>
      <ApiSettingsLayout custShopCode={custShopCode} ecSiteCode={EC_SITE_CODE.NEXT_ENGINE}>
        {(props) => (
          <NextEngineCredentialsForm
            custShopCode={custShopCode}
            integrationSettings={props.integrationSettings}
          />
        )}
      </ApiSettingsLayout>
    </BasePageDiv>
  );
}

export default withErrorBoundary(NextEngineApiSettingsPage);
