import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import Loading from '../../../shared/layout/components/Loading';
import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { useSuppliers } from '../../settings/suppliers/hooks';
import { ItemList } from '../components/itemList';
import type { SearchItemsConditionFormType } from '../form';

const parseItemSearchParams = createSearchParamsParser<SearchItemsConditionFormType>(
  () => ({
    itemNo: undefined,
    gtinCode: undefined,
    itemName: undefined,
    supplierCode: undefined,
    itemTypeCode: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
    setItemFlag: undefined,
  }),
  {
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
    setItemFlag: parseBooleanParam,
  },
);

function ItemsIndexPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseItemSearchParams(search as Record<string, string | undefined>);
  const { isSuppliersLoading } = useSuppliers();

  return (
    <>
      {isSuppliersLoading ? (
        <Loading />
      ) : (
        <BasePageDiv>
          <ItemList defaultSearchCondition={searchCondition} />
        </BasePageDiv>
      )}
    </>
  );
}

export default withErrorBoundary(ItemsIndexPage);
