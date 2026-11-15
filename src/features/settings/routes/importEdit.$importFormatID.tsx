import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import ImportSettingsEdit from '../importSettings/components/ImportSettingsEdit';

function SettingsImportEditPage() {
  return (
    <BasePageDiv>
      <ImportSettingsEdit />
    </BasePageDiv>
  );
}

export default withErrorBoundary(SettingsImportEditPage);
