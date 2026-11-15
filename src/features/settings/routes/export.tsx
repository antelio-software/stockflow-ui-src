import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ExportSettingsPage from '../export/components';

function SettingsExportPage() {
  return (
    <BasePageDiv>
      <ExportSettingsPage />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsExportPage);
