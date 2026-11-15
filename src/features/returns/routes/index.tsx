import { useSearch } from '@tanstack/react-router';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import ReturnList from '../components/returnList';
import type { SearchReturnsConditionFormType } from '../form';

const parseReturnSearchParams = createSearchParamsParser<SearchReturnsConditionFormType>(
  () => ({
    returnNo: undefined,
    orderNo: undefined,
    cashOnDeliveryTransInvNo: undefined,
    returnReason: undefined,
    dateReturnFrom: undefined,
    dateReturnTo: undefined,
    limit: undefined,
    offset: undefined,
  }),
  {
    limit: parseNumberParam(),
    offset: parseNumberParam(),
  },
);

function ReturnsIndexPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseReturnSearchParams(
    (search ?? {}) as Record<string, string | undefined>,
  );

  return (
    <BasePageDiv>
      <ReturnList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(ReturnsIndexPage);
