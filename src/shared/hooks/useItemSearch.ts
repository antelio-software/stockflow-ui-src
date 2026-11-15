import { useCallback, useRef, useState } from 'react';
import { useItemNo } from '../systemMasters/hooks';

export const useItemSearch = () => {
  const [searchItemNo, setSearchItemNo] = useState<string | undefined>();
  const [searchItemName, setSearchItemName] = useState<string | undefined>();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { itemNoList, isItemNoLoading, isFetching, refetch } = useItemNo({
    limit: 300,
    offset: 0,
    itemNo: searchItemNo,
    itemName: searchItemName,
  });

  const handleItemNoSearchChange = useCallback((search: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!search) {
      debounceTimerRef.current = setTimeout(() => {
        setSearchItemNo(undefined);
        setSearchItemName(undefined);
      }, 100);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      setSearchItemName(undefined);
      setSearchItemNo(search);
    }, 300);
  }, []);

  const handleItemNameSearchChange = useCallback((search: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!search) {
      debounceTimerRef.current = setTimeout(() => {
        setSearchItemNo(undefined);
        setSearchItemName(undefined);
      }, 100);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      setSearchItemNo(undefined);
      setSearchItemName(search);
    }, 300);
  }, []);

  return {
    itemNoList,
    displayList: itemNoList,
    isLoading: isItemNoLoading,
    isFetching: isItemNoLoading,
    isSearching: isFetching && !isItemNoLoading,
    handleItemNoSearchChange,
    handleItemNameSearchChange,
    refetch,
  };
};
