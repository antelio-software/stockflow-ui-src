import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeferredSearchCondition } from '../../../../shared/hooks/useDeferredSearchCondition';
import type { SearchArrivalPlansConditionFormType } from '../../form';
import ArrivalPlanDataTable from './ArrivalPlanDataTable';
import SearchArrivalPlanForm from './SearchArrivalPlanForm';

interface ArrivalPlanListProps {
  defaultSearchCondition?: SearchArrivalPlansConditionFormType;
}

export const ArrivalPlanList: React.FC<ArrivalPlanListProps> = ({ defaultSearchCondition }) => {
  const {
    formState: searchCondition,
    setFormState: setSearchCondition,
    appliedState: apiSearchCondition,
    commitFormState,
  } = useDeferredSearchCondition<SearchArrivalPlansConditionFormType>(defaultSearchCondition ?? {});
  const [selectedItemPONos, setSelectedItemPONos] = useState<string[]>([]);
  const prevAppliedSearchKeyRef = useRef<string>('');
  const appliedSearchKey = useMemo(() => JSON.stringify(apiSearchCondition), [apiSearchCondition]);

  const handleSearch = (formData: SearchArrivalPlansConditionFormType) => {
    commitFormState(formData);
  };

  const handleBulkDelete = () => {
    // This will be handled by ArrivalPlanDataTable
  };

  useEffect(() => {
    if (prevAppliedSearchKeyRef.current === appliedSearchKey) {
      return;
    }
    prevAppliedSearchKeyRef.current = appliedSearchKey;
    setSelectedItemPONos([]);
  }, [appliedSearchKey]);

  return (
    <div className="bg-white rounded-2xl p-6 mx-6 max-md:mx-0 max-md:p-4 max-md:mb-24 shadow-none border-none">
      <SearchArrivalPlanForm
        searchCondition={searchCondition}
        setSearchCondition={setSearchCondition}
        onSearch={handleSearch}
      />

      <div className="mt-6 max-md:mt-4">
        <ArrivalPlanDataTable
          searchCondition={apiSearchCondition}
          setSelectedItemPONos={setSelectedItemPONos}
          selectedItemPONos={selectedItemPONos}
          onBulkDelete={handleBulkDelete}
        />
      </div>
    </div>
  );
};
