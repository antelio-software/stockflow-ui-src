import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { ItemImportCreate } from '../../components/itemImportCreate';

function ItemImportCreatePage() {
  return (
    <BasePageDiv>
      <ItemImportCreate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ItemImportCreatePage);
