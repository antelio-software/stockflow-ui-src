import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { OrderList } from '../components/orderList';
import type { SearchOrdersConditionFormType } from '../form/order-create-form';

const parseOrderSearchParams = createSearchParamsParser<SearchOrdersConditionFormType>(
  () => ({
    orderNo: undefined,
    orderStateCode: undefined,
    custShopCode: undefined,
    mallOrderNo: undefined,
    shippingName: undefined,
    itemNo: undefined,
    gtinCode: undefined,
    paymentMethodCode: undefined,
    transporterCode: undefined,
    dateOrderFrom: undefined,
    dateOrderTo: undefined,
    isOrderError: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  }),
  {
    isOrderError: parseBooleanParam,
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
  },
);

function OrdersIndexPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseOrderSearchParams(search as Record<string, string | undefined>);

  return (
    <BasePageDiv>
      <OrderList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrdersIndexPage);
