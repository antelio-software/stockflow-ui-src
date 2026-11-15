import { useQueryClient } from '@tanstack/react-query';
import type { QueryKey } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import { SearchUtil } from '../../utils/searchUtil';
import type { SearchParamsCompatible } from '../../utils/searchUtil';

type BuildQueryParams<TCondition> = (condition: TCondition) => Record<string, string>;
type BuildInvalidateKeys<TCondition> = (condition: TCondition) => QueryKey[];
type OnSubmitSideEffect<TCondition> = (condition: TCondition) => void;

interface UseSearchSubmitOptions<TCondition extends SearchParamsCompatible<TCondition>> {
  routePath: string;
  condition: TCondition;
  buildQueryParams?: BuildQueryParams<TCondition>;
  invalidateQueries?: BuildInvalidateKeys<TCondition>;
  onAfterSubmit?: OnSubmitSideEffect<TCondition>;
}

/**
 * Centralises the submit behaviour across search forms:
 * - Convert condition into URL search parameters
 * - Navigate to the target route
 * - Invalidate relevant TanStack Query caches
 * - Execute optional side-effect callbacks
 */
export const useSearchSubmit = <TCondition extends SearchParamsCompatible<TCondition>>({
  routePath,
  condition,
  buildQueryParams,
  invalidateQueries,
  onAfterSubmit,
}: UseSearchSubmitOptions<TCondition>) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const resolveQueryParams = buildQueryParams ?? SearchUtil.buildSearchParams<TCondition>;

  return useCallback(() => {
    const resetCondition = { ...condition, offset: 0 } as TCondition;
    const searchParams = resolveQueryParams(resetCondition);
    navigate({
      to: routePath,
      search: () => searchParams,
    });

    if (invalidateQueries) {
      const queryKeys = invalidateQueries(resetCondition);
      for (const queryKey of queryKeys) {
        queryClient.invalidateQueries({ queryKey });
      }
    }

    onAfterSubmit?.(resetCondition);
  }, [
    condition,
    invalidateQueries,
    navigate,
    onAfterSubmit,
    queryClient,
    resolveQueryParams,
    routePath,
  ]);
};
