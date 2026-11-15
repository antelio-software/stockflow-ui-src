import { useParams } from '@tanstack/react-router';
import { EC_SITE_CODE } from '../../../../shared/constants/const';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { MakeshopCredentialsForm } from '../components/api-settings/MakeshopCredentialsForm';
import { ApiSettingsLayout } from '../components/api-settings/layout/ApiSettingsLayout';

function MakeshopApiSettingsPage() {
  // @ts-ignore - see context
  const { custShopCode } = useParams({ strict: false }) as { custShopCode: string };

  return (
    <BasePageDiv>
      <ApiSettingsLayout custShopCode={custShopCode} ecSiteCode={EC_SITE_CODE.MAKE_SHOP}>
        <MakeshopCredentialsForm custShopCode={custShopCode} />
      </ApiSettingsLayout>
    </BasePageDiv>
  );
}

export default withErrorBoundary(MakeshopApiSettingsPage);
