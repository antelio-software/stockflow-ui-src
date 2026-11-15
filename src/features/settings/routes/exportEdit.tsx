import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ExportEditSection from '../export/components/exportEdit';

function SettingsExportEditPage() {
  return (
    <BasePageDiv>
      <ExportEditSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsExportEditPage);
