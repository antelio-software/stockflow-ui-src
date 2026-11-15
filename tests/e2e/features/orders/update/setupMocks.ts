import fs from 'node:fs';
import path from 'node:path';
import type { BrowserContext, Route } from '@playwright/test';
import { testBaseURL } from '../../../../../playwright.config';

type Json = Record<string, unknown> | Record<string, unknown>[] | unknown;

const SHARED_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/shared/mocks');
const ITEM_FEATURE_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/features/items/create/mocks');
const ORDER_FEATURE_CREATE_MOCK_BASE = path.join(
  process.cwd(),
  'tests/e2e/features/orders/create/mocks',
);
const ORDER_FEATURE_UPDATE_MOCK_BASE = path.join(
  process.cwd(),
  'tests/e2e/features/orders/update/mocks',
);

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
const shopsListMock = loadJson(path.join(ORDER_FEATURE_CREATE_MOCK_BASE, 'shops-list.json'));
const itemsListMock = loadJson(path.join(ITEM_FEATURE_MOCK_BASE, 'items-list.json'));
const paymentMethodsMock = loadJson(
  path.join(ORDER_FEATURE_CREATE_MOCK_BASE, 'payment-methods.json'),
);
const transporterCodesMock = loadJson(
  path.join(ORDER_FEATURE_CREATE_MOCK_BASE, 'transporter-codes.json'),
);
const deliveryTimesMock = loadJson(
  path.join(ORDER_FEATURE_CREATE_MOCK_BASE, 'delivery-times.json'),
);
const optionWrappingCodesMock = loadJson(
  path.join(ORDER_FEATURE_CREATE_MOCK_BASE, 'option-wrapping-codes.json'),
);
const delivSlipIssueMethodsMock = loadJson(
  path.join(ORDER_FEATURE_CREATE_MOCK_BASE, 'deliv-slip-issue-methods.json'),
);
const orderDetailMock = loadJson(path.join(ORDER_FEATURE_UPDATE_MOCK_BASE, 'order-detail.json'));

export interface OrderUpdateMockOptions {
  updateOrderResponse?: {
    status?: number;
    body?: Json;
  };
}

export interface OrderUpdateMockController {
  getUpdateOrderCallCount: () => number;
}

const fulfill = (route: Route, data: Json, status = 200) => {
  const origin = route.request().headers().origin;
  return route.fulfill(jsonResponse(data, status, origin));
};

export const setupOrderUpdateMocks = async (
  context: BrowserContext,
  options?: OrderUpdateMockOptions,
): Promise<OrderUpdateMockController> => {
  let updateOrderCalls = 0;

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

  await context.route(/\/items(?:\?.*)?$/, async (route) => {
    await fulfill(route, itemsListMock);
  });

  await context.route('**/master/payment-method', async (route) => {
    await fulfill(route, paymentMethodsMock);
  });

  await context.route('**/master/transporter-code-b2c', async (route) => {
    await fulfill(route, transporterCodesMock);
  });

  await context.route(/\/master\/delivery-time.*$/, async (route) => {
    await fulfill(route, deliveryTimesMock);
  });

  await context.route('**/master/option-wrapping-code', async (route) => {
    await fulfill(route, optionWrappingCodesMock);
  });

  await context.route('**/master/deliv-slip-issue-method', async (route) => {
    await fulfill(route, delivSlipIssueMethodsMock);
  });

  await context.route('**/master/zip-check', async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;
    if (method === 'OPTIONS') {
      await route.fulfill({ status: 200, headers: buildCorsHeaders(origin) });
      return;
    }
    await fulfill(route, {
      address1: 'Tokyo',
      address2: 'Chiyoda-ku',
      address3: '',
      phonetic1: '',
      phonetic2: '',
      phonetic3: '',
      prefcode: '13',
      zipcode: '1000001',
    });
  });

  await context.route('**/ec-orders/detail', async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;
    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }
    await route.fulfill(jsonResponse(orderDetailMock, 200, origin));
  });

  await context.route('**/ec-orders/update', async (route) => {
    const method = route.request().method();
    const origin = route.request().headers().origin;
    if (method === 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers: buildCorsHeaders(origin),
      });
      return;
    }
    updateOrderCalls += 1;
    const override = options?.updateOrderResponse;
    await route.fulfill(
      jsonResponse(override?.body ?? { message: 'updated' }, override?.status ?? 200, origin),
    );
  });

  return {
    getUpdateOrderCallCount: () => updateOrderCalls,
  };
};
