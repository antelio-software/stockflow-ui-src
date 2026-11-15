import { useSearch } from '@tanstack/react-router';
import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../shared/constants/ui';
import { BasePageDiv } from '../../../shared/layout/components/BasePageDiv';
import { withErrorBoundary } from '../../../shared/layout/components/ErrorBoundary';
import {
  createSearchParamsParser,
  parseBooleanParam,
  parseNumberParam,
} from '../../../shared/utils/searchParamsParser';
import { DateUtil } from '../../../utils/dateUtil';
import { InventorySpecificTimeList } from '../components/inventorySpecificTime';
import type { SearchInventoriesHistoryConditionFormType } from '../form';

const getDefaultDateTarget = () => DateUtil.formatDateToYYYYMMDD(new Date()) ?? '';

const parseInventorySpecificTimeParams =
  createSearchParamsParser<SearchInventoriesHistoryConditionFormType>(
    () => ({
      dateTarget: getDefaultDateTarget(),
      siteCode: undefined,
      itemNo: undefined,
      gtinCode: undefined,
      itemName: undefined,
      itemTypeCode: undefined,
      showQtyZeroFlag: undefined,
      limit: DEFAULT_LIMIT,
      offset: DEFAULT_OFFSET,
    }),
    {
      limit: parseNumberParam({ fallback: DEFAULT_LIMIT }),
      offset: parseNumberParam({ fallback: DEFAULT_OFFSET }),
      showQtyZeroFlag: parseBooleanParam,
    },
  );

function InventorySpecificTimePage() {
  const search = useSearch({ strict: false });
  const searchCondition = parseInventorySpecificTimeParams(
    search as Record<string, string | undefined>,
  );

  return (
    <BasePageDiv>
      <InventorySpecificTimeList defaultSearchCondition={searchCondition} />
    </BasePageDiv>
  );
}

export default withErrorBoundary(InventorySpecificTimePage);
