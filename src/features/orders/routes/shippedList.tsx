import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { DateUtil } from '../../../utils/dateUtil';
import ShippedOrderList from '../components/shippedOrderList';
import type { SearchShippedOrdersFormType } from '../components/shippedOrderList/types';

const parseShippedOrderSearchParams = createSearchParamsParser<SearchShippedOrdersFormType>(
  () => ({
    shipId: undefined,
    transInvNo: undefined,
    orderNo: undefined,
    custShopCode: undefined,
    mallOrderNo: undefined,
    paymentMethodCode: undefined,
    shippingName: undefined,
    transporterCode: undefined,
    itemNo: undefined,
    gtinCode: undefined,
    dateShipFrom: DateUtil.formatDateToYYYYMMDD(new Date()),
    dateShipTo: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  }),
  {
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
  },
);

function OrderShippedListPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseShippedOrderSearchParams(
    search as Record<string, string | undefined>,
  );

  return (
    <BasePageDiv>
      <ShippedOrderList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(OrderShippedListPage);
