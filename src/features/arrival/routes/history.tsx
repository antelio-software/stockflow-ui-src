import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { ArrivalHistoryList } from '../components/arrivalHistoryList';
import type { SearchArrivalHistoryConditionFormType } from '../form';

const parseArrivalHistorySearchParams =
  createSearchParamsParser<SearchArrivalHistoryConditionFormType>(
    () => ({
      itemPONo: undefined,
      dateDelivFinishFrom: undefined,
      dateDelivFinishTo: undefined,
      showCancelPOFlag: undefined,
      itemNo: undefined,
      gtinCode: undefined,
      itemName: undefined,
      packingID: undefined,
      limit: DEFAULT_LIMIT,
      offset: DEFAULT_OFFSET,
    }),
    {
      showCancelPOFlag: parseBooleanParam,
      limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
      offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
    },
  );

function ArrivalsHistoryPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseArrivalHistorySearchParams(
    search as Record<string, string | undefined>,
  );

  return (
    <BasePageDiv>
      <ArrivalHistoryList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ArrivalsHistoryPage);
