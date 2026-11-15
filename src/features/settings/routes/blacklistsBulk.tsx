import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import BlacklistsBulkSection from '../blacklists/components/BlacklistsBulkSection';

function SettingsBlacklistsBulkPage() {
  return (
    <BasePageDiv>
      <BlacklistsBulkSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsBlacklistsBulkPage);
