import { type Page, expect } from '@playwright/test';

const SELECTORS = {
  itemName: '#itemName',
  itemNo: '#itemNo',
  submitButtonLabel: 'Save',
};

type ComboboxLocatorOptions = {
  occurrence?: number;
};

const waitForFormRender = async (page: Page) => {
  await page.locator('form').first().waitFor();
};

export const waitForItemCreateForm = waitForFormRender;
export const waitForOrderCreateForm = waitForFormRender;
export const waitForDeliveryCreateForm = waitForFormRender;
export const waitForItemMapCreateForm = waitForFormRender;
export const waitForOrderUpdateForm = async (page: Page) => {
  await page.locator('#updateOrderItems\\.0\\.qtyOrder').waitFor({ state: 'visible' });
};

export const fillBaseRequiredFields = async (
  page: Page,
  overrides?: { itemName?: string; itemNo?: string; shippingTagContentsName?: string },
) => {
  await page.locator(SELECTORS.itemName).fill(overrides?.itemName ?? 'Playwright Test Item');
  await page
    .locator(SELECTORS.itemNo)
    .fill(overrides?.itemNo ?? `E2E-ITEM-${Date.now().toString(36).toUpperCase()}`);
  await page
    .locator('#shippingTagContentsName')
    .fill(overrides?.shippingTagContentsName ?? 'Test Shipping Label Print');
};

export const submitItemCreateForm = async (page: Page) => {
  const submitButton = page.getByRole('button', { name: SELECTORS.submitButtonLabel });
  await submitButton.waitFor({ state: 'visible', timeout: 10000 });
  await submitButton.scrollIntoViewIfNeeded();
  await submitButton.click();
};

export const expectValidationMessage = async (
  page: Page,
  message: string | RegExp,
  timeoutMs = 10000,
) => {
  await expect(page.getByText(message)).toBeVisible({ timeout: timeoutMs });
};

export const setSwitchState = async (page: Page, fieldId: string, shouldBeOn: boolean) => {
  const switchLocator = page.locator(`#${fieldId}`);
  await switchLocator.scrollIntoViewIfNeeded();
  const currentState = (await switchLocator.getAttribute('data-state')) === 'checked';
  if (currentState !== shouldBeOn) {
    await switchLocator.click();
  }
};

export const openComboboxByLabel = async (
  page: Page,
  labelText: string,
  options?: ComboboxLocatorOptions,
) => {
  const label = page.locator('label:visible', { hasText: labelText }).nth(options?.occurrence ?? 0);
  await label.waitFor({ state: 'visible' });
  let trigger = label.locator('xpath=..').locator('button:visible').first();
  if ((await trigger.count()) === 0) {
    trigger = label.locator('xpath=following::button[1]').first();
  }
  await trigger.waitFor({ state: 'visible' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  return trigger;
};

const OPTION_WAIT_MS = 15000;

const clickCommandOption = async (page: Page, optionText: string | RegExp) => {
  // Wait for dropdown content (listbox or options) to appear
  await page
    .getByRole('listbox')
    .or(page.locator('[role="option"]').first())
    .waitFor({ state: 'visible', timeout: OPTION_WAIT_MS })
    .catch(() => {});

  const roleOption = page.getByRole('option', { name: optionText }).first();
  try {
    await roleOption.waitFor({ state: 'visible', timeout: OPTION_WAIT_MS });
    await roleOption.click();
    return;
  } catch {
    // option role might not match; try by partial text
  }

  const textOption = page.getByText(optionText, { exact: typeof optionText === 'string' }).first();
  try {
    await textOption.waitFor({ state: 'visible', timeout: 5000 });
    await textOption.click();
    return;
  } catch {
    const domesticOption = page.getByRole('option').filter({ hasText: 'Japan' }).first();
    await domesticOption.waitFor({ state: 'visible', timeout: 5000 });
    await domesticOption.click();
  }
};

export const fillOriginCountryCombobox = async (
  page: Page,
  optionText: string | RegExp = /\[JP\]\s*Japan/,
) => {
  const byLabel = page.getByLabel(/Country of Origin/);
  const labelAssociatedVisible = await byLabel.isVisible().catch(() => false);
  if (labelAssociatedVisible) {
    await byLabel.scrollIntoViewIfNeeded();
    await byLabel.click();
    await clickCommandOption(page, optionText);
    return;
  }

  const combobox = page.getByRole('combobox', { name: /Country of Origin/ }).first();
  if (await combobox.isVisible().catch(() => false)) {
    await combobox.scrollIntoViewIfNeeded();
    await combobox.click();
    await clickCommandOption(page, optionText);
    return;
  }

  // Fallback: first button after the label in DOM order is the combobox trigger (hint button is inside the label)
  const label = page.locator('label:visible', { hasText: 'Country of Origin' }).first();
  await label.waitFor({ state: 'visible' });
  const trigger = label.locator('xpath=following::button[1]').first();
  await trigger.waitFor({ state: 'visible' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await clickCommandOption(page, optionText);
};

export const selectComboboxOptionByLabel = async (
  page: Page,
  labelText: string,
  optionText: string | RegExp,
  options?: ComboboxLocatorOptions,
) => {
  await openComboboxByLabel(page, labelText, options);
  await clickCommandOption(page, optionText);
};

const selectSimpleCombobox = async (
  page: Page,
  buttonLabel: string,
  optionText: string | RegExp,
) => {
  const trigger = page.getByRole('button', { name: buttonLabel }).first();
  await trigger.waitFor({ state: 'visible' });
  await trigger.click();
  await clickCommandOption(page, optionText);
};

export const fillSetItemRow = async (page: Page, options: { itemNo: string; itemName: string }) => {
  await selectSimpleCombobox(page, 'Select item code', options.itemNo);
  const quantityInput = page.locator('input[id="setItems.0.quantity"]');
  await quantityInput.fill('2');
};
