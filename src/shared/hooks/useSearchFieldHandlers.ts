import type React from 'react';
import { useCallback } from 'react';

type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

/**
 * Provides shared change handlers for search forms with consistent state updates.
 * Keeps event handling logic in one place while allowing forms to focus on layout only.
 */
export const useSearchFieldHandlers = <T extends object>(setState: SetState<T>) => {
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = event.target;
      setState((prev) => ({
        ...prev,
        [name as keyof T]: value,
      }));
    },
    [setState],
  );

  const handleSelectChange = useCallback(
    (name: keyof T, value: string | undefined | null) => {
      setState((prev) => ({
        ...prev,
        [name]: value === '' ? undefined : (value ?? undefined),
      }));
    },
    [setState],
  );

  const handleBooleanChange = useCallback(
    (name: keyof T, checked: boolean) => {
      setState((prev) => ({
        ...prev,
        [name]: checked,
      }));
    },
    [setState],
  );

  const handleDateChange = useCallback(
    (name: keyof T, value: string | undefined) => {
      setState((prev) => ({
        ...prev,
        [name]: value,
      }));
    },
    [setState],
  );

  return {
    handleInputChange,
    handleSelectChange,
    handleBooleanChange,
    handleDateChange,
  };
};
