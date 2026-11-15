import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ExportCreateSection from '../export/components/exportCreate';

function SettingsExportCreatePage() {
  return (
    <BasePageDiv>
      <ExportCreateSection />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsExportCreatePage);
