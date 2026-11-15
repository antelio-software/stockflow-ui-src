import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import type { SearchArrivalHistoryConditionFormType } from '../../form';
import ArrivalHistoryDataTable from './ArrivalHistoryDataTable';
import SearchArrivalHistoryForm from './SearchArrivalHistoryForm';

interface ArrivalHistoryListProps {
  defaultSearchCondition?: SearchArrivalHistoryConditionFormType;
}

export const ArrivalHistoryList: React.FC<ArrivalHistoryListProps> = ({
  defaultSearchCondition,
}) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchArrivalHistoryConditionFormType>(
    defaultSearchCondition ?? {},
  );

  const handleSearch = (formData: SearchArrivalHistoryConditionFormType) => {
    commitFormState(formData);
  };

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <SearchArrivalHistoryForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />

      <div className="mt-6 max-md:mt-4">
        <ArrivalHistoryDataTable searchCondition={apiSearchCondition} />
      </div>
    </div>
  );
};

export default ArrivalHistoryList;
