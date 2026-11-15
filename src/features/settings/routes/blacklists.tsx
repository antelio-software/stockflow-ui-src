import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import BlacklistsPage from '../blacklists/components';

function SettingsBlacklistsPage() {
  return (
    <BasePageDiv>
      <BlacklistsPage />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsBlacklistsPage);
