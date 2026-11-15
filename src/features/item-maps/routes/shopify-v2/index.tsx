import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../shared/constants/ui';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseNumberParam,
} from '../../../../shared/utils/searchParamsParser';
import { ItemMapList } from '../../components/itemMapList';
import type { SearchItemMapConditionFormType } from '../../form';

const parseItemMapSearchParams = createSearchParamsParser<SearchItemMapConditionFormType>(
  () => ({
    custShopCode: undefined,
    itemNo: undefined,
    ecItemNo: undefined,
    gtinCode: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  }),
  {
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
  },
);

function ItemMapShopifyV2IndexPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseItemMapSearchParams(search as Record<string, string | undefined>);

  return (
    <BasePageDiv>
      <ItemMapList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ItemMapShopifyV2IndexPage);
