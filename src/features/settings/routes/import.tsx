import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ImportSettingsList from '../importSettings/components/ImportSettingsList';

function SettingsImportPage() {
  return (
    <BasePageDiv>
      <ImportSettingsList />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsImportPage);
