import fs from 'node:fs';
import path from 'node:path';
import type { BrowserContext, Route } from '@playwright/test';
import { testBaseURL } from '../../../../../playwright.config';

type Json = Record<string, unknown> | Record<string, unknown>[] | unknown;

const SHARED_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/shared/mocks');
const FEATURE_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/features/items/create/mocks');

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
const itemTypeCodesMock = loadJson(path.join(SHARED_MOCK_BASE, 'masters/item-type-codes.json'));
const itemGroupCodesMock = loadJson(path.join(SHARED_MOCK_BASE, 'masters/item-group-codes.json'));
const itemNoMock = loadJson(path.join(SHARED_MOCK_BASE, 'masters/item-no.json'));
const itemsListMock = loadJson(path.join(FEATURE_MOCK_BASE, 'items-list.json'));

export interface ItemCreateMockOptions {
  postItemResponse?: {
    status?: number;
    body?: Json;
  };
}

export interface ItemCreateMockController {
  getPostItemCallCount: () => number;
}

const fulfill = (route: Route, data: Json, status = 200) => {
  const origin = route.request().headers().origin;
  return route.fulfill(jsonResponse(data, status, origin));
};

export const setupItemCreateMocks = async (
  context: BrowserContext,
  options?: ItemCreateMockOptions,
): Promise<ItemCreateMockController> => {
  let postItemCalls = 0;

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

  await context.route('**/master/item-type-code', async (route) => {
    await fulfill(route, itemTypeCodesMock);
  });

  await context.route('**/master/item-group-code', async (route) => {
    await fulfill(route, itemGroupCodesMock);
  });

  await context.route(/\/master\/item-no(?:\?.*)?$/, async (route) => {
    await fulfill(route, itemNoMock);
  });

  await context.route('**/items/SKU-001', async (route) => {
    if (route.request().method() === 'GET') {
      const list = itemsListMock as { items: Json[] };
      await fulfill(route, list.items[0] ?? {});
    } else {
      await route.continue();
    }
  });

  await context.route('**/items/SKU-002', async (route) => {
    if (route.request().method() === 'GET') {
      const list = itemsListMock as { items: Json[] };
      await fulfill(route, list.items[1] ?? {});
    } else {
      await route.continue();
    }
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

    if (method === 'POST') {
      postItemCalls += 1;
      const override = options?.postItemResponse;
      await route.fulfill(
        jsonResponse(override?.body ?? { message: 'created' }, override?.status ?? 201, origin),
      );
      return;
    }

    await route.continue();
  });

  return {
    getPostItemCallCount: () => postItemCalls,
  };
};
