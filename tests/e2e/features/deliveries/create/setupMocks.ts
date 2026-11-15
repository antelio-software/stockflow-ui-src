import fs from 'node:fs';
import path from 'node:path';
import type { BrowserContext, Route } from '@playwright/test';
import { testBaseURL } from '../../../../../playwright.config';

type Json = Record<string, unknown> | Record<string, unknown>[] | unknown;

const SHARED_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/shared/mocks');
const FEATURE_MOCK_BASE = path.join(process.cwd(), 'tests/e2e/features/deliveries/create/mocks');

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
const deliveriesListMock = loadJson(path.join(FEATURE_MOCK_BASE, 'deliveries-list.json'));
const ecCustomersListMock = loadJson(path.join(FEATURE_MOCK_BASE, 'ec-customers-list.json'));
const paymentMethodsMock = loadJson(path.join(FEATURE_MOCK_BASE, 'payment-methods.json'));
const transporterCodesMock = loadJson(path.join(FEATURE_MOCK_BASE, 'transporter-codes.json'));
const deliveryTimesMock = loadJson(path.join(FEATURE_MOCK_BASE, 'delivery-times.json'));
const optionWrappingCodesMock = loadJson(
  path.join(FEATURE_MOCK_BASE, 'option-wrapping-codes.json'),
);

export interface DeliveryCreateMockOptions {
  postDeliveryResponse?: {
    status?: number;
    body?: Json;
  };
}

export interface DeliveryCreateMockController {
  getPostDeliveryCallCount: () => number;
}

const fulfill = (route: Route, data: Json, status = 200) => {
  const origin = route.request().headers().origin;
  return route.fulfill(jsonResponse(data, status, origin));
};

export const setupDeliveryCreateMocks = async (
  context: BrowserContext,
  options?: DeliveryCreateMockOptions,
): Promise<DeliveryCreateMockController> => {
  let postDeliveryCalls = 0;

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

  await context.route('**/master/payment-method', async (route) => {
    await fulfill(route, paymentMethodsMock);
  });

  await context.route('**/master/transporter-code-b2b', async (route) => {
    await fulfill(route, transporterCodesMock);
  });

  await context.route('**/master/option-wrapping-code', async (route) => {
    await fulfill(route, optionWrappingCodesMock);
  });

  await context.route(/\/master\/delivery-time.*$/, async (route) => {
    await fulfill(route, deliveryTimesMock);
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

  await context.route(/\/deliveries(?:\?.*)?$/, async (route) => {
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
      await fulfill(route, deliveriesListMock);
      return;
    }

    if (method === 'POST') {
      postDeliveryCalls += 1;
      const override = options?.postDeliveryResponse;
      await route.fulfill(
        jsonResponse(
          override?.body ?? { message: 'delivery-created' },
          override?.status ?? 201,
          origin,
        ),
      );
      return;
    }

    await route.continue();
  });

  await context.route(/\/ec-customers(?:\?.*)?$/, async (route) => {
    await fulfill(route, ecCustomersListMock);
  });

  return {
    getPostDeliveryCallCount: () => postDeliveryCalls,
  };
};
