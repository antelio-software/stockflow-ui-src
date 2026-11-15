import { useCallback, useEffect, useState } from 'react';

type SetStateAction<T> = T | ((prevState: T) => T);

/**
 * Manages editable search conditions vs. the last applied condition.
 * Keeps the existing UI pattern where forms stage values locally before committing.
 */
export const useDeferredSearchCondition = <T>(initialState: T) => {
  const [formState, setFormState] = useState<T>(initialState);
  const [appliedState, setAppliedState] = useState<T>(initialState);

  useEffect(() => {
    setFormState(initialState);
    setAppliedState(initialState);
  }, [initialState]);

  const updateFormState = useCallback((action: SetStateAction<T>) => {
    setFormState((prev) =>
      typeof action === 'function' ? (action as (arg: T) => T)(prev) : action,
    );
  }, []);

  const commitFormState = useCallback((nextState: T) => {
    setFormState(nextState);
    setAppliedState(nextState);
  }, []);

  return {
    formState,
    setFormState: updateFormState,
    appliedState,
    setAppliedState,
    commitFormState,
  };
};

export type UseDeferredSearchConditionReturn<T> = ReturnType<typeof useDeferredSearchCondition<T>>;
