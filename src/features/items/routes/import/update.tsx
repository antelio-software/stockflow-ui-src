import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { ItemImportUpdate } from '../../components/itemImportUpdate';

function ItemImportUpdatePage() {
  return (
    <BasePageDiv>
      <ItemImportUpdate />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ItemImportUpdatePage);
