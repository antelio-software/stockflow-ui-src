import fs from 'node:fs';
import path from 'node:path';
import type { BrowserContext, Route } from '@playwright/test';
import { testBaseURL } from '../../../../../playwright.config';

type Json = Record<string, unknown> | Record<string, unknown>[] | unknown;

const SHARED_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/shared/mocks');
const FEATURE_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/features/item-maps/create/mocks');

const loadJson = <T = Json>(absolutePath: string): T => {
  const fileContent = fs.readFileSync(absolutePath, 'utf-8');
  return JSON.parse(fileContent) as T;
};

const buildCorsHeaders = (origin?: string) => ({
  'access-control-allow-origin': origin ?? testBaseURL,
  'access-control-allow-credentials': 'true',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': '*',
});

const jsonResponse = (data: Json, status = 200, origin?: string) => ({
  status,
  headers: {
    'content-type': 'application/json',
    ...buildCorsHeaders(origin),
  },
  body: JSON.stringify(data),
});

const checkSessionMock = loadJson(path.join(SHARED_MOCK_BASE, 'auth/check-session.json'));
const itemNoMock = loadJson(path.join(SHARED_MOCK_BASE, 'masters/item-no.json'));
const shopsListMock = loadJson(path.join(FEATURE_MOCK_BASE, 'shops-list.json'));
const itemsListMock = loadJson(path.join(FEATURE_MOCK_BASE, 'items-list.json'));
const itemMapsListMock = loadJson(path.join(FEATURE_MOCK_BASE, 'item-maps-list.json'));
const csvImportMock = loadJson(path.join(FEATURE_MOCK_BASE, 'csv-import-response.json'));

export interface ItemMapCreateMockOptions {
  postItemMapResponse?: {
    status?: number;
    body?: Json;
  };
}

export interface ItemMapCreateMockController {
  getPostItemMapCallCount: () => number;
  getLastPostItemMapBody: () => unknown | null;
}

const fulfill = (route: Route, data: Json, status = 200) => {
  const origin = route.request().headers().origin;
  return route.fulfill(jsonResponse(data, status, origin));
};

export const setupItemMapCreateMocks = async (
  context: BrowserContext,
  options?: ItemMapCreateMockOptions,
): Promise<ItemMapCreateMockController> => {
  let postItemMapCalls = 0;
  let lastPostItemMapBody: unknown | null = null;

  await context.route('**/auth/login', async (route) => {
    const origin = route.request().headers().origin;
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }
    await route.fulfill(jsonResponse({ message: 'signed-in' }, 200, origin));
  });

  await context.route('**/account-info/company-to-display-first', async (route) => {
    await fulfill(route, checkSessionMock);
  });

  await context.route(/\/shops(?:\?.*)?$/, async (route) => {
    await fulfill(route, shopsListMock);
  });

  await context.route(/\/master\/item-no(?:\?.*)?$/, async (route) => {
    await fulfill(route, itemNoMock);
  });

  await context.route(/\/items(?:\?.*)?$/, async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;

    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }

    if (method === 'GET') {
      await fulfill(route, itemsListMock);
      return;
    }

    await route.continue();
  });

  await context.route(/\/item-maps(?:\?.*)?$/, async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;

    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }

    if (method === 'GET') {
      await fulfill(route, itemMapsListMock);
      return;
    }

    if (method === 'POST') {
      postItemMapCalls += 1;
      try {
        lastPostItemMapBody = route.request().postDataJSON() ?? null;
      } catch {
        lastPostItemMapBody = null;
      }
      const override = options?.postItemMapResponse;
      await route.fulfill(
        jsonResponse(
          override?.body ?? [{ custShopCode: 'SHOP-001', itemNo: 'SKU-001', ecItemNo: 'EC-001' }],
          override?.status ?? 201,
          origin,
        ),
      );
      return;
    }

    await route.continue();
  });

  await context.route('**/item-maps/csv/list', async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;
    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }
    await route.fulfill(jsonResponse(csvImportMock, 200, origin));
  });

  return {
    getPostItemMapCallCount: () => postItemMapCalls,
    getLastPostItemMapBody: () => lastPostItemMapBody,
  };
};
