import { type BrowserContext, type Page, expect, test } from '@playwright/test';
import { seedAuthStorage } from '../../../shared/auth';
import { expectValidationMessage, waitForDeliveryCreateForm } from '../../../shared/ui/formHelpers';
import {
  type DeliveryCreateMockController,
  type DeliveryCreateMockOptions,
  setupDeliveryCreateMocks,
} from './setupMocks';

const DELIVERY_CREATE_PATH = '/deliveries/create';

const bootstrapDeliveryCreatePage = async (
  context: BrowserContext,
  page: Page,
  options?: DeliveryCreateMockOptions,
): Promise<DeliveryCreateMockController> => {
  const mockController = await setupDeliveryCreateMocks(context, options);
  await seedAuthStorage(page);
  await page.goto(DELIVERY_CREATE_PATH);
  await page.waitForLoadState('load');
  await waitForDeliveryCreateForm(page);
  return mockController;
};

const selectDateFromPicker = async (page: Page, fieldId: string) => {
  await page.locator(`#${fieldId}`).click();
  const dayButton = page.locator('button[data-day]').first();
  await dayButton.waitFor({ state: 'visible', timeout: 10000 });
  await dayButton.click();
  await expect(page.locator(`#${fieldId}`)).not.toHaveValue('');
};

const ensureItemPanelOpen = async (page: Page) => {
  const trigger = page.getByRole('button', { name: /Item Details\s*1/ }).first();
  await trigger.waitFor({ state: 'visible' });
  const currentState = await trigger.getAttribute('data-state');
  if (currentState !== 'open') {
    await trigger.click();
  }
};

const selectShop = async (page: Page) => {
  const trigger = page.locator('#custShopCode');
  await trigger.waitFor({ state: 'visible' });
  await trigger.click();
  const option = page.getByRole('option', { name: /Playlight Store/ });
  await option.waitFor({ state: 'visible', timeout: 10000 });
  await option.click();
};

const fillItemRow = async (page: Page) => {
  await ensureItemPanelOpen(page);
  const codeButton = page.getByRole('button', { name: 'Enter code' }).first();
  await codeButton.waitFor({ state: 'visible', timeout: 10000 });
  await codeButton.click();
  const skuOption = page.getByRole('option', { name: 'SKU-001' });
  await skuOption.waitFor({ state: 'visible', timeout: 10000 });
  await skuOption.click();
  await page.locator('#ecOrderItems\\.0\\.qtyOrder').fill('5');
  await expect(page.locator('#ecOrderItems\\.0\\.qtyOrder')).toHaveValue('5');
};

const ensureDeliveryCustomerSectionOpen = async (page: Page) => {
  const trigger = page.getByRole('button', { name: 'Delivery Destination Info' }).first();
  await trigger.waitFor({ state: 'visible' });
  const isExpanded = (await trigger.getAttribute('data-state')) === 'open';
  if (!isExpanded) {
    await trigger.click();
  }
  await page.locator('#shippingAddress1').waitFor({ state: 'visible', timeout: 5000 });
};

const fillCustomerSection = async (page: Page) => {
  await ensureDeliveryCustomerSectionOpen(page);
  const trigger = page.getByRole('button', { name: /Select a delivery destination/ });
  await trigger.waitFor({ state: 'visible', timeout: 10000 });
  await trigger.click();
  const option = page.getByRole('option', { name: 'Test Delivery Destination A' });
  await option.waitFor({ state: 'visible', timeout: 10000 });
  await option.click();
  await expect(page.locator('#shippingName')).toHaveValue('Test Delivery Destination A');
  await expect(page.locator('#shippingZipCode')).toHaveValue('1500001');
  await expect(page.locator('#shippingPrefName')).toHaveText(/Tokyo/);
  await expect(page.locator('#shippingAddress1')).toHaveValue('Shibuya-ku Jingumae 1-1-1');
  await expect(page.locator('#shippingPhone')).toHaveValue('0312345678');
};

const selectTransporter = async (page: Page, optionLabel = 'Yamato Transport TA-Q-BIN') => {
  const trigger = page.locator('#transporterCode');
  await trigger.click();
  const option = page.getByRole('option', { name: optionLabel });
  await option.waitFor({ state: 'visible', timeout: 10000 });
  await option.click();
  await expect(page.locator('#transporterCode')).not.toContainText('Please select');
};

const fillDeliveryCreateRequiredFields = async (page: Page) => {
  await selectDateFromPicker(page, 'dateOrder');
  await selectShop(page);
  await fillItemRow(page);
  await fillCustomerSection(page);
  await selectTransporter(page);
};

const submitDeliveryCreateForm = async (page: Page) => {
  await page.getByRole('button', { name: 'Save' }).click();
};

test.describe('Deliveries Create - Required fields ui', () => {
  test('Scenario A: Register successfully with required fields only', async ({ page, context }) => {
    const mockController = await bootstrapDeliveryCreatePage(context, page);
    await fillDeliveryCreateRequiredFields(page);
    await submitDeliveryCreateForm(page);

    await expect.poll(() => mockController.getPostDeliveryCallCount()).toBe(1);
    await expect(page).toHaveURL(/\/deliveries$/);
  });

  test('Scenario B: When required fields are missing, submission is blocked by validation', async ({
    page,
    context,
  }) => {
    const mockController = await bootstrapDeliveryCreatePage(context, page);
    await submitDeliveryCreateForm(page);

    await expectValidationMessage(page, 'Enter the order date');
    await expectValidationMessage(page, 'Select a shop');
    await expect(
      page.locator('p.text-red-500', { hasText: 'Select a delivery destination' }),
    ).toBeVisible();
    await expectValidationMessage(page, 'Enter the name');
    await expectValidationMessage(page, 'Enter the postal code');
    await expectValidationMessage(page, 'Select a prefecture');
    await expectValidationMessage(page, 'Enter Address 1');
    await expectValidationMessage(page, 'Enter the phone number');
    await ensureItemPanelOpen(page);
    await expectValidationMessage(page, 'Enter the item code');
    await expectValidationMessage(page, 'Enter the quantity');
    await expectValidationMessage(page, 'Select a delivery method');
    expect(mockController.getPostDeliveryCallCount()).toBe(0);

    await fillDeliveryCreateRequiredFields(page);
    await submitDeliveryCreateForm(page);
    await expect.poll(() => mockController.getPostDeliveryCallCount()).toBe(1);
    await expect(page).toHaveURL(/\/deliveries$/);
  });
});
