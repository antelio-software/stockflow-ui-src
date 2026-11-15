import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useCallback, useMemo } from 'react';
import { DEFAULT_PAGE } from '../constants/ui';

type SetPageAction = number | ((prevPage: number) => number);

type UsePageHistoryStateOptions = {
  queryKey?: string;
  defaultPage?: number;
};

const normalizePage = (value: unknown, fallback: number) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const nextPage = Math.trunc(value);
    return nextPage >= fallback ? nextPage : fallback;
  }
  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed >= fallback) {
      return parsed;
    }
  }
  return fallback;
};

export const usePageHistoryState = ({
  queryKey = 'page',
  defaultPage = DEFAULT_PAGE,
}: UsePageHistoryStateOptions = {}): [number, (action: SetPageAction) => void] => {
  const navigate = useNavigate();
  const router = useRouterState();
  const currentPath = router.location.pathname;
  const search = router.location.search as Record<string, unknown>;

  const currentPage = useMemo(
    () => normalizePage(search[queryKey], defaultPage),
    [defaultPage, queryKey, search],
  );

  const setCurrentPage = useCallback(
    (action: SetPageAction) => {
      const nextPageRaw = typeof action === 'function' ? action(currentPage) : action;
      const nextPage = normalizePage(nextPageRaw, defaultPage);
      if (nextPage === currentPage) return;

      const nextSearch: Record<string, string> = {};
      for (const [key, value] of Object.entries(search)) {
        if (key === queryKey) continue;
        if (value === undefined || value === null || value === '') continue;
        nextSearch[key] = String(value);
      }

      if (nextPage !== defaultPage) {
        nextSearch[queryKey] = String(nextPage);
      }

      navigate({
        to: currentPath,
        search: () => nextSearch,
      });
    },
    [currentPage, currentPath, defaultPage, navigate, queryKey, search],
  );

  return [currentPage, setCurrentPage];
};
