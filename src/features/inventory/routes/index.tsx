import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { InventoryList } from '../components/inventoryList';
import type { SearchInventoriesConditionFormType } from '../form';

const parseInventorySearchParams = createSearchParamsParser<SearchInventoriesConditionFormType>(
  () => ({
    itemNo: undefined,
    gtinCode: undefined,
    itemName: undefined,
    itemTypeCode: undefined,
    dateShippingDeadlineFrom: undefined,
    dateShippingDeadlineTo: undefined,
    siteCode: undefined,
    showArrivalFlag: undefined,
    showQtyWaitAllocate: undefined,
    showQtyZeroFlag: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  }),
  {
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
    showArrivalFlag: parseBooleanParam,
    showQtyWaitAllocate: parseBooleanParam,
    showQtyZeroFlag: parseBooleanParam,
  },
);

function InventoryIndexPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseInventorySearchParams(search as Record<string, string | undefined>);

  return (
    <BasePageDiv>
      <InventoryList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(InventoryIndexPage);
