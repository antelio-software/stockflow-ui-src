import { useParams } from '@tanstack/react-router';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { EcCubeCredentialsForm } from '../components/api-settings/EcCubeCredentialsForm';
import { ApiSettingsLayout } from '../components/api-settings/layout/ApiSettingsLayout';

function EcCubeApiSettingsPage() {
  // @ts-ignore - see context
  const { custShopCode } = useParams({ strict: false }) as { custShopCode: string };

  return (
    <BasePageDiv>
      <ApiSettingsLayout custShopCode={custShopCode} ecSiteCode={EC_SITE_CODE.EC_CUBE_4}>
        {(props) => (
          <EcCubeCredentialsForm
            custShopCode={custShopCode}
            integrationSettings={props.integrationSettings}
          />
        )}
      </ApiSettingsLayout>
    </BasePageDiv>
  );
}

export default withErrorBoundary(EcCubeApiSettingsPage);
