import type React from 'react';
import { useMemo } from 'react';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import type { SearchReturnsConditionFormType } from '../../form';
import ReturnDataTable from './ReturnDataTable';
import SearchReturnForm from './SearchReturnForm';

interface ReturnListProps {
  defaultSearchCondition?: SearchReturnsConditionFormType;
}

const ReturnList: React.FC<ReturnListProps> = ({ defaultSearchCondition }) => {
  const initialCondition: SearchReturnsConditionFormType = defaultSearchCondition ?? {};

  const { formState, setFormState, appliedState, commitFormState } =
    useDeferredSearchCondition<SearchReturnsConditionFormType>(initialCondition);

  const handleSearch = (condition: SearchReturnsConditionFormType) => {
    commitFormState(condition);
  };

  const tableKey = useMemo(() => JSON.stringify(appliedState ?? {}), [appliedState]);

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <SearchReturnForm
        searchCondition={formState}
        setSearchCondition={setFormState}
        onSearch={handleSearch}
      />

      <div className="mt-6 max-md:mt-4">
        <ReturnDataTable key={tableKey} searchCondition={appliedState} />
      </div>
    </div>
  );
};

export default ReturnList;
