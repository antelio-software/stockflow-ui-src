import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import BlacklistsCreateSection from '../blacklists/components/BlacklistsCreateSection';

function SettingsBlacklistsCreatePage() {
  return (
    <BasePageDiv>
      <BlacklistsCreateSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsBlacklistsCreatePage);
