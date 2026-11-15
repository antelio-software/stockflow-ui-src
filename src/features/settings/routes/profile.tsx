import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import { ProfileSettings } from '../profile/components/ProfileSettings';

function SettingsProfilePage() {
  return (
    <BasePageDiv>
      <ProfileSettings />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsProfilePage);
