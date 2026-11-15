import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { ArrivalPlanList } from '../components/arrivalPlanList';
import type { SearchArrivalPlansConditionFormType } from '../form';

const parseArrivalPlanSearchParams = createSearchParamsParser<SearchArrivalPlansConditionFormType>(
  () => ({
    itemPONo: undefined,
    dateDelivPromiseFrom: undefined,
    dateDelivPromiseTo: undefined,
    itemNo: undefined,
    gtinCode: undefined,
    itemName: undefined,
    packingID: undefined,
    poStateCode: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  }),
  {
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
  },
);

function ArrivalsPlanPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseArrivalPlanSearchParams(
    search as Record<string, string | undefined>,
  );

  return (
    <BasePageDiv>
      <ArrivalPlanList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ArrivalsPlanPage);
