import { DEFAULT_LIMIT, DEFAULT_OFFSET } from '../../../../../shared/constants/ui';
import type { BlacklistDataName } from '../../dtos/dtos';

export type SearchBlacklistsFormType = {
  dataName?: BlacklistDataName;
  data?: string;
  limit?: number;
  offset?: number;
};

export type BlacklistSelection = { blacklistId: string; dataName: BlacklistDataName };
export type BlacklistsTab = 'list' | 'new' | 'bulk';

export const DEFAULT_BLACKLIST_SEARCH_CONDITION: SearchBlacklistsFormType = {
  limit: DEFAULT_LIMIT,
  offset: DEFAULT_OFFSET,
};
