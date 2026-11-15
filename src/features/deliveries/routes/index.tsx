import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import DeliveryInstructionList from '../components/deliveryInstructionList';
import type { SearchDeliveryInstructionFormType } from '../components/deliveryInstructionList/types';

const parseDeliverySearchParams = createSearchParamsParser<SearchDeliveryInstructionFormType>(
  () => ({
    orderNo: undefined,
    custShopCode: undefined,
    deliveryStatus: undefined,
    deliveryPlanDateFrom: undefined,
    deliveryPlanDateTo: undefined,
    shippingName: undefined,
    itemNo: undefined,
    gtinCode: undefined,
    transporterCode: undefined,
    dateShipFrom: undefined,
    dateShipTo: undefined,
    isOrderError: undefined,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_OFFSET,
  }),
  {
    limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
    offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
    isOrderError: parseBooleanParam,
  },
);

function DeliveriesIndexPage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseDeliverySearchParams(search as Record<string, string | undefined>);

  return (
    <BasePageDiv>
      <DeliveryInstructionList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(DeliveriesIndexPage);
