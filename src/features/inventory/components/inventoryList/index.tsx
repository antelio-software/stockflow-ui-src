import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import type { SearchInventoriesConditionFormType } from '../../form';
import { InventoryDataTable } from './InventoryDataTable';
import { InventorySearchForm } from './InventorySearchForm';

interface InventoryListProps {
  defaultSearchCondition?: SearchInventoriesConditionFormType;
}

export const InventoryList: React.FC<InventoryListProps> = ({ defaultSearchCondition }) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchInventoriesConditionFormType>(defaultSearchCondition ?? {});

  const handleSearch = (condition: SearchInventoriesConditionFormType) => {
    commitFormState(condition);
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <InventorySearchForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />
      <div className="mt-6">
        <InventoryDataTable searchCondition={apiSearchCondition} />
      </div>
    </div>
  );
};
