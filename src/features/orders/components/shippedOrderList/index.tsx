import { useState } from 'react';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import SearchShippedOrderForm from './SearchShippedOrderForm';
import ShippedOrderDataTable from './ShippedOrderDataTable';
import {
  DEFAULT_SHIPPED_SEARCH_CONDITION,
  type SearchShippedOrdersFormType,
  type ShippedOrderSelection,
} from './types';

interface ShippedOrderListProps {
  defaultSearchCondition?: SearchShippedOrdersFormType;
}

export const ShippedOrderList: React.FC<ShippedOrderListProps> = ({ defaultSearchCondition }) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchShippedOrdersFormType>(
    defaultSearchCondition ?? DEFAULT_SHIPPED_SEARCH_CONDITION,
  );

  const [selectedOrders, setSelectedOrders] = useState<ShippedOrderSelection[]>([]);

  const handleSearch = (condition: SearchShippedOrdersFormType) => {
    commitFormState({
      ...condition,
      limit: condition.limit ?? DEFAULT_SHIPPED_SEARCH_CONDITION.limit,
      offset: 0,
    });
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 shadow-none border-none max-md:mx-0 max-md:p-4 max-md:mb-24">
      <style>{`
        tbody tr:hover .shipped-order-row-action-button {
          opacity: 1;
        }
      `}</style>
      <SearchShippedOrderForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />
      <div className="mt-6">
        <ShippedOrderDataTable
          searchCondition={apiSearchCondition}
          selectedOrders={selectedOrders}
          setSelectedOrders={setSelectedOrders}
        />
      </div>
    </div>
  );
};

export default ShippedOrderList;
