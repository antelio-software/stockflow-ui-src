import { useSearch } from '@tanstack/react-router';
import { BasePageDiv } from '../../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../../shared/layout/components/ErrorBoundary';
import { createSearchParamsParser } from '../../../../shared/utils/searchParamsParser';
import OrderIncludingCreate from '../../components/orderIncluding';
import type { SearchOrderIncludingFormType } from '../../components/orderIncluding/types';

const parseOrderIncludingSearchParams = createSearchParamsParser<SearchOrderIncludingFormType>(
  () => ({
    shippingName: undefined,
  }),
);

function OrderIncludingCreatePage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseOrderIncludingSearchParams(
    search as Record<string, string | undefined>,
  );

  return (
    <BasePageDiv>
      <OrderIncludingCreate defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderIncludingCreatePage);
