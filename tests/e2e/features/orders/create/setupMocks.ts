import fs from 'node:fs';
import path from 'node:path';
import type { BrowserContext, Route } from '@playwright/test';
import { testBaseURL } from '../../../../../playwright.config';

type Json = Record<string, unknown> | Record<string, unknown>[] | unknown;

const SHARED_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/shared/mocks');
const ITEM_FEATURE_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/features/items/create/mocks');
const ORDER_FEATURE_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/features/orders/create/mocks');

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
const shopsListMock = loadJson(path.join(ORDER_FEATURE_MOCK_BASE, 'shops-list.json'));
const itemsListMock = loadJson(path.join(ITEM_FEATURE_MOCK_BASE, 'items-list.json'));
const ordersListMock = loadJson(path.join(ORDER_FEATURE_MOCK_BASE, 'orders-list.json'));
const paymentMethodsMock = loadJson(path.join(ORDER_FEATURE_MOCK_BASE, 'payment-methods.json'));
const transporterCodesMock = loadJson(path.join(ORDER_FEATURE_MOCK_BASE, 'transporter-codes.json'));
const deliveryTimesMock = loadJson(path.join(ORDER_FEATURE_MOCK_BASE, 'delivery-times.json'));
const optionWrappingCodesMock = loadJson(
  path.join(ORDER_FEATURE_MOCK_BASE, 'option-wrapping-codes.json'),
);
const delivSlipIssueMethodsMock = loadJson(
  path.join(ORDER_FEATURE_MOCK_BASE, 'deliv-slip-issue-methods.json'),
);
const zipCloudMock = loadJson(path.join(ORDER_FEATURE_MOCK_BASE, 'zipcloud-response.json'));

export interface OrderCreateMockOptions {
  postOrderResponse?: {
    status?: number;
    body?: Json;
  };
  receiptResponse?: {
    status?: number;
    body?: Json;
  };
}

export interface OrderCreateMockController {
  getPostOrderCallCount: () => number;
  getReceiptUpsertCallCount: () => number;
}

const fulfill = (route: Route, data: Json, status = 200) => {
  const origin = route.request().headers().origin;
  return route.fulfill(jsonResponse(data, status, origin));
};

export const setupOrderCreateMocks = async (
  context: BrowserContext,
  options?: OrderCreateMockOptions,
): Promise<OrderCreateMockController> => {
  let postOrderCalls = 0;
  let receiptUpsertCalls = 0;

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
    await fulfill(route, itemsListMock);
  });

  await context.route('**/master/payment-method', async (route) => {
    await fulfill(route, paymentMethodsMock);
  });

  await context.route('**/master/transporter-code', async (route) => {
    await fulfill(route, transporterCodesMock);
  });

  await context.route('**/master/transporter-code-b2c', async (route) => {
    await fulfill(route, transporterCodesMock);
  });

  await context.route('**/master/option-wrapping-code', async (route) => {
    await fulfill(route, optionWrappingCodesMock);
  });

  await context.route(/\/master\/delivery-time.*$/, async (route) => {
    await fulfill(route, deliveryTimesMock);
  });

  await context.route('**/master/deliv-slip-issue-method', async (route) => {
    await fulfill(route, delivSlipIssueMethodsMock);
  });

  await context.route('**/zipcloud.ibsnet.co.jp/api/search**', async (route) => {
    await route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(zipCloudMock),
    });
  });

  await context.route('**/master/zip-check', async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;
    if (method === 'OPTIONS') {
      await route.fulfill({ status: 200, headers: buildCorsHeaders(origin) });
      return;
    }
    // Return first result directly (new zip-check API format)
    const results = (zipCloudMock as { results?: unknown[] })?.results;
    const firstResult = results?.[0] ?? {};
    await fulfill(route, firstResult as Json);
  });

  await context.route('**/ec-orders/receipts/upsert', async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;
    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }
    receiptUpsertCalls += 1;
    const override = options?.receiptResponse;
    await route.fulfill(
      jsonResponse(
        override?.body ?? { message: 'receipt-upserted' },
        override?.status ?? 200,
        origin,
      ),
    );
  });

  await context.route(/\/ec-orders(?:\?.*)?$/, async (route) => {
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
      await fulfill(route, ordersListMock);
      return;
    }

    if (method === 'POST') {
      postOrderCalls += 1;
      const override = options?.postOrderResponse;
      await route.fulfill(
        jsonResponse(override?.body ?? { message: 'created' }, override?.status ?? 201, origin),
      );
      return;
    }

    await route.continue();
  });

  return {
    getPostOrderCallCount: () => postOrderCalls,
    getReceiptUpsertCallCount: () => receiptUpsertCalls,
  };
};
