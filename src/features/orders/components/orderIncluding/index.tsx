import { toast } from '@acme/design-system';
import { t } from 'i18next';
import { useState } from 'react';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';

import { useSetOrderIncludingMutation } from '../../hooks';
import OrderIncludingCreateDataTable from './OrderIncludingCreateDataTable';
import SearchOrderIncludingForm from './SearchOrderIncludingForm';
import type { OrderIncludingCreateSelection, SearchOrderIncludingFormType } from './types';

interface OrderIncludingCreateProps {
  defaultSearchCondition?: SearchOrderIncludingFormType;
}

const OrderIncludingCreate: React.FC<OrderIncludingCreateProps> = ({ defaultSearchCondition }) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchOrderIncludingFormType>(defaultSearchCondition ?? {});
  const [selectedOrderIncludings, setSelectedOrderIncludings] = useState<
    OrderIncludingCreateSelection[]
  >([]);
  const { mutateAsync: setOrderIncluding, isPending: isSettingOrderIncluding } =
    useSetOrderIncludingMutation();

  const handleSearch = (condition: SearchOrderIncludingFormType) => {
    commitFormState(condition);
  };

  const runIncludingMutation = async (
    includingFlag: boolean,
    selectionsOverride?: OrderIncludingCreateSelection[],
  ) => {
    const selections = selectionsOverride ?? selectedOrderIncludings;
    if (selections.length === 0) {
      toast.error(
        includingFlag
          ? t('order.including-create:toolbar.bundleEmptyError')
          : t('order.including-create:toolbar.excludeEmptyError'),
      );
      return;
    }

    const payload = selections
      .map((selection) => ({
        includingGroupNo: selection.includingGroupNo,
        custShopCode: selection.custShopCode,
        orderNos: selection.orderNos.filter((orderNo): orderNo is string => Boolean(orderNo)),
      }))
      .filter((entry) => entry.orderNos.length > 0);

    if (payload.length === 0) {
      toast.error(
        includingFlag
          ? t('order.including-create:toolbar.bundleEmptyError')
          : t('order.including-create:toolbar.excludeEmptyError'),
      );
      return;
    }

    try {
      const response = await setOrderIncluding({
        includingFlag,
        setIncludingList: payload,
      });

      const successEntries = response.filter((entry) => entry.success);
      const failedEntries = response.filter((entry) => !entry.success);

      if (failedEntries.length > 0) {
        const messageKey = includingFlag
          ? 'order.including-create:toolbar.bundlePartial'
          : 'order.including-create:toolbar.excludePartial';
        const defaultError = t('common:unknown');
        toast.error(
          t(messageKey, {
            success: successEntries.length,
            failed: failedEntries.length,
            message:
              failedEntries
                .map((entry) => entry.error?.message)
                .filter(Boolean)
                .join('\n') || defaultError,
          }),
        );
      } else {
        const successKey = includingFlag
          ? 'order.including-create:toolbar.bundleSuccess'
          : 'order.including-create:toolbar.excludeSuccess';
        toast.success(
          t(successKey, {
            count: successEntries.length,
          }),
        );
      }
      if (!selectionsOverride) {
        setSelectedOrderIncludings([]);
      }
    } catch (_error) {
      const errorKey = includingFlag
        ? 'order.including-create:toolbar.bundleApiError'
        : 'order.including-create:toolbar.excludeApiError';
      toast.error(t(errorKey));
    }
  };

  const handleBundle = () => {
    void runIncludingMutation(true);
  };

  const handleExclude = () => {
    void runIncludingMutation(false);
  };

  const handleBundleGroup = (selection: OrderIncludingCreateSelection) => {
    void runIncludingMutation(true, [selection]);
  };

  const handleExcludeGroup = (selection: OrderIncludingCreateSelection) => {
    void runIncludingMutation(false, [selection]);
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 shadow-none border-none max-md:mx-0 max-md:p-4 max-md:mb-24">
      <SearchOrderIncludingForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />
      <div className="mt-6">
        <OrderIncludingCreateDataTable
          searchCondition={apiSearchCondition}
          onBundle={handleBundle}
          onExclude={handleExclude}
          onBundleGroup={handleBundleGroup}
          onExcludeGroup={handleExcludeGroup}
          setSelectedOrderIncludings={setSelectedOrderIncludings}
          selectedOrderIncludings={selectedOrderIncludings}
          isSubmitting={isSettingOrderIncluding}
        />
      </div>
    </div>
  );
};

export default OrderIncludingCreate;
