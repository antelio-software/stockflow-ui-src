import { type BrowserContext, type Page, expect, test } from '@playwright/test';
import { seedAuthStorage } from '../../../shared/auth';
import { expectValidationMessage } from '../../../shared/ui/formHelpers';
import {
  type ItemMapCreateMockController,
  type ItemMapCreateMockOptions,
  setupItemMapCreateMocks,
} from './setupMocks';

const ITEM_MAP_CREATE_PATH = '/item-maps/create';
const SHOP_SELECTOR_ID = '#shop';

const bootstrapItemMapCreatePage = async (
  context: BrowserContext,
  page: Page,
  options?: ItemMapCreateMockOptions,
): Promise<ItemMapCreateMockController> => {
  const mockController = await setupItemMapCreateMocks(context, options);
  await seedAuthStorage(page);
  await page.goto(ITEM_MAP_CREATE_PATH);
  await page.waitForLoadState('load');
  await page.locator(SHOP_SELECTOR_ID).waitFor({ state: 'visible', timeout: 15000 });
  return mockController;
};

const selectShop = async (page: Page) => {
  await page.locator(SHOP_SELECTOR_ID).waitFor({ state: 'visible' });
  await page.locator(SHOP_SELECTOR_ID).click();
  const option = page.getByRole('option', { name: /Playlight Store/ });
  await option.waitFor({ state: 'visible', timeout: 10000 });
  await option.click();
};

const fillManualForm = async (page: Page) => {
  await page.locator('#ecItemNo').waitFor({ state: 'visible', timeout: 10000 });
  await page.locator('#ecItemNo').fill('EC-001');
  const itemNoTrigger = page.getByRole('button', { name: 'Enter code' }).first();
  await itemNoTrigger.waitFor({ state: 'visible', timeout: 10000 });
  await itemNoTrigger.click();
  const skuOption = page.getByRole('option', { name: /SKU-001/ }).first();
  await skuOption.waitFor({ state: 'visible', timeout: 10000 });
  await skuOption.click();
  await page.locator('#syncStockFlag').click();
};

const submitManualForm = async (page: Page) => {
  await page.getByRole('button', { name: 'Register' }).click();
};

test.describe('Item Map Create - Manual registration', () => {
  test('Scenario A: After selecting a shop, enter the required fields and register successfully', async ({ page, context }) => {
    const mockController = await bootstrapItemMapCreatePage(context, page);
    await expect(page.getByRole('tab', { name: 'Add New' })).toHaveCount(0);

    await selectShop(page);
    await expect(page.getByRole('tab', { name: 'Add New' })).toBeVisible();
    await page.getByRole('tab', { name: 'Add New' }).click();

    await fillManualForm(page);
    await submitManualForm(page);

    await expect(page.getByText('Registration completed')).toBeVisible();
    await expect.poll(() => mockController.getPostItemMapCallCount()).toBe(1);
  });

  test('Scenario B: When required fields are missing, submission is blocked by validation', async ({
    page,
    context,
  }) => {
    const mockController = await bootstrapItemMapCreatePage(context, page);
    await selectShop(page);
    await page.getByRole('tab', { name: 'Add New' }).click();
    await submitManualForm(page);

    await expectValidationMessage(page, 'Item Code (EC side) is required');
    await expectValidationMessage(page, 'Item Code (SC side) is required');
    expect(mockController.getPostItemMapCallCount()).toBe(0);
  });
});

const importCsvAndWaitForResults = async (page: Page) => {
  const dataImportTab = page.getByRole('tab', { name: 'Data Import' });
  await dataImportTab.waitFor({ state: 'visible', timeout: 10000 });
  await dataImportTab.click();

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles('tests/e2e/features/item-maps/create/mocks/itemmaps.csv');

  await page
    .getByRole('button', { name: /^(Register|Upload)$/ })
    .first()
    .click();
  await expect(page.getByText('Succeeded')).toBeVisible();
  await page.getByText('This item is not registered').waitFor();
};

test.describe('Item Map Create - CSV import', () => {
  test('Scenario C: If unregistered items are excluded, only the other targets can be saved', async ({
    page,
    context,
  }) => {
    const mockController = await bootstrapItemMapCreatePage(context, page);
    await selectShop(page);
    await importCsvAndWaitForResults(page);

    const footerSubmitButton = page.getByRole('button', { name: 'Save' });
    await expect(footerSubmitButton).toBeEnabled();

    await Promise.all([
      page.waitForRequest(
        (req) => /\/item-maps$/.test(new URL(req.url()).pathname) && req.method() === 'POST',
      ),
      footerSubmitButton.click(),
    ]);

    await expect.poll(() => mockController.getPostItemMapCallCount()).toBe(1);
    const body = mockController.getLastPostItemMapBody() as {
      itemMaps?: Array<{ itemNo?: string }>;
    } | null;
    const sentItemNos = (body?.itemMaps ?? []).map((m) => m.itemNo);
    expect(sentItemNos).toEqual(['SKU-001']);
  });

  test('Scenario D: If unregistered items are targeted, the save button is disabled', async ({
    page,
    context,
  }) => {
    const mockController = await bootstrapItemMapCreatePage(context, page);
    await selectShop(page);
    await importCsvAndWaitForResults(page);

    const unregisteredCheckbox = page.locator('#item-checkbox-1');
    await unregisteredCheckbox.click();

    const footerSubmitButton = page.getByRole('button', { name: 'Save' });
    await expect(footerSubmitButton).toBeDisabled();

    expect(mockController.getPostItemMapCallCount()).toBe(0);
  });
});
