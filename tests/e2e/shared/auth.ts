import type { Page } from '@playwright/test';

type AuthStorageState = {
  state: {
    companyCode: string;
    companyName: string;
  };
  version: number;
};

const defaultAuthState: AuthStorageState = {
  state: {
    companyCode: 'E2E-COMPANY',
    companyName: 'Codex QA Co. Ltd.',
  },
  version: 0,
};

export const seedAuthStorage = async (
  page: Page,
  overrides?: Partial<AuthStorageState['state']>,
) => {
  const payload: AuthStorageState = {
    ...defaultAuthState,
    state: {
      ...defaultAuthState.state,
      ...overrides,
    },
  };

  await page.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
    },
    ['auth-storage', JSON.stringify(payload)],
  );
};
