import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import { DateUtil } from '../../../../utils/dateUtil';
import type { SearchInventoriesHistoryConditionFormType } from '../../form';
import { InventorySpecificTimeDataTable } from './InventorySpecificTimeDataTable';
import { InventorySpecificTimeSearchForm } from './InventorySpecificTimeSearchForm';

const getDefaultDateTarget = () => DateUtil.formatDateToYYYYMMDD(new Date()) ?? '';

interface InventorySpecificTimeListProps {
  defaultSearchCondition?: SearchInventoriesHistoryConditionFormType;
}

export const InventorySpecificTimeList: React.FC<InventorySpecificTimeListProps> = ({
  defaultSearchCondition,
}) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchInventoriesHistoryConditionFormType>(
    defaultSearchCondition ?? {
      dateTarget: getDefaultDateTarget(),
    },
  );

  const handleSearch = (condition: SearchInventoriesHistoryConditionFormType) => {
    commitFormState(condition);
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <InventorySpecificTimeSearchForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />
      <div className="mt-6">
        <InventorySpecificTimeDataTable searchCondition={apiSearchCondition} />
      </div>
    </div>
  );
};
