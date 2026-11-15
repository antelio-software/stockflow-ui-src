import { expect, test } from '@playwright/test';
import { seedAuthStorage } from '../../../shared/auth';
import {
  expectValidationMessage,
  fillBaseRequiredFields,
  fillOriginCountryCombobox,
  fillSetItemRow,
  setSwitchState,
  submitItemCreateForm,
  waitForItemCreateForm,
} from '../../../shared/ui/formHelpers';
import { type ItemCreateMockController, setupItemCreateMocks } from './setupMocks';

const ITEM_CREATE_PATH = '/items/create';

test.describe('Items Create - Required fields ui', () => {
  let mockController: ItemCreateMockController;

  test.beforeEach(async ({ context, page }) => {
    mockController = await setupItemCreateMocks(context);
    await seedAuthStorage(page);
    await page.goto(ITEM_CREATE_PATH);
    await page.waitForLoadState('load');
    await waitForItemCreateForm(page);
  });

  test('Scenario A: Register successfully with required fields only', async ({ page }) => {
    await fillBaseRequiredFields(page);
    await submitItemCreateForm(page);

    await expect(page).toHaveURL(/\/items$/);
    expect(mockController.getPostItemCallCount()).toBe(1);
  });

  test('Scenario B: When required fields are missing, submission is blocked by validation', async ({ page }) => {
    await page.locator('#itemName').fill('');
    await page.locator('#itemNo').fill('');

    await submitItemCreateForm(page);

    await expectValidationMessage(page, 'Item Name is required');
    await expectValidationMessage(page, 'Item Code is required');
    expect(mockController.getPostItemCallCount()).toBe(0);

    await page.locator('#itemNo').fill('ABC@123');
    await page.locator('#itemNo').blur();
    await expectValidationMessage(page, 'Enter using narrow alphanumeric characters, hyphens, and underscores');

    await fillBaseRequiredFields(page, { itemName: 'Playwright valid data' });
    await expect(page.locator('text=Item Name is required')).toHaveCount(0);
  });

  test('Scenario C: Required fields added by toggles are also validated', async ({ page }) => {
    await fillBaseRequiredFields(page);
    await setSwitchState(page, 'checkDateExpirationFlag', true);
    await setSwitchState(page, 'foreignItemFlag', true);
    await setSwitchState(page, 'setItemFlag', true);

    await submitItemCreateForm(page);

    await expectValidationMessage(page, 'HS Code is required');
    await expectValidationMessage(page, 'Country of Origin is required');
    await expectValidationMessage(page, 'Major Category is required');
    await expectValidationMessage(page, 'Middle Category is required');
    await expectValidationMessage(page, 'Ship-by Date Setting is required');
    await expectValidationMessage(page, 'Item Code is required');

    await page.locator('#hSCode').fill('12');
    await fillOriginCountryCombobox(page);
    await page.locator('#productHSDescription1').fill('Clothing');
    await page.locator('#productHSDescription2').fill('Clothing (non-hazardous)');
    await page.locator('#daysBeforeShippingDeadline').fill('15');
    // Wait for set item Combobox to be ready (items API must load first)
    await page
      .getByRole('button', { name: 'Select item code' })
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
    await fillSetItemRow(page, { itemNo: 'SKU-001', itemName: 'Existing Item A' });

    await submitItemCreateForm(page);
    await expect(page).toHaveURL(/\/items$/);
    expect(mockController.getPostItemCallCount()).toBe(1);
  });

  test('Scenario D: Verify positive-number validation of optional numeric fields', async ({ page }) => {
    await fillBaseRequiredFields(page);
    await page.locator('#sizeD').fill('-1');
    await page.locator('#sizeW').fill('-2');
    await page.locator('#sizeH').fill('-3');

    await submitItemCreateForm(page);

    await expectValidationMessage(page, 'Height must be a number of 0 or more');
    await expectValidationMessage(page, 'Width must be a number of 0 or more');
    await expectValidationMessage(page, 'Length must be a number of 0 or more');
    expect(mockController.getPostItemCallCount()).toBe(0);

    await page.locator('#sizeD').fill('10');
    await page.locator('#sizeW').fill('5');
    await page.locator('#sizeH').fill('3');

    await submitItemCreateForm(page);
    await expect(page.getByText('Height must be a number of 0 or more')).toHaveCount(0);
    await expect(page.getByText('Width must be a number of 0 or more')).toHaveCount(0);
    await expect(page.getByText('Length must be a number of 0 or more')).toHaveCount(0);
    expect(mockController.getPostItemCallCount()).toBe(1);
  });

  test('Scenario E: Verify that an unfilled error appears for set items and can be resolved', async ({
    page,
  }) => {
    await fillBaseRequiredFields(page);
    await setSwitchState(page, 'setItemFlag', true);
    await page.locator('#setItems\\.0\\.quantity').fill('-1');

    await submitItemCreateForm(page);

    await expectValidationMessage(page, 'Item Code is required');
    await expectValidationMessage(page, 'Component count must be an integer of 1 or more');
    expect(mockController.getPostItemCallCount()).toBe(0);

    await fillSetItemRow(page, { itemNo: 'SKU-001', itemName: 'Existing Item A' });
    await page.locator('#setItems\\.0\\.quantity').fill('2');

    await submitItemCreateForm(page);
    await expect(page).toHaveURL(/\/items$/);
    expect(mockController.getPostItemCallCount()).toBe(1);
  });
});
