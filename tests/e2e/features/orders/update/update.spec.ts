import { type BrowserContext, type Page, expect, test } from '@playwright/test';
import { seedAuthStorage } from '../../../shared/auth';
import { expectValidationMessage, waitForOrderUpdateForm } from '../../../shared/ui/formHelpers';
import { type OrderUpdateMockController, setupOrderUpdateMocks } from './setupMocks';

const ORDER_UPDATE_PATH = '/orders/update/SHOP-001/ORDER-001';

const bootstrapOrderUpdatePage = async (
  context: BrowserContext,
  page: Page,
): Promise<OrderUpdateMockController> => {
  const mockController = await setupOrderUpdateMocks(context);
  await seedAuthStorage(page);
  await page.goto(ORDER_UPDATE_PATH);
  await waitForOrderUpdateForm(page);
  return mockController;
};

const ensureShippingSectionOpen = async (page: Page) => {
  const trigger = page.getByRole('button', { name: 'Delivery Info' }).first();
  await trigger.waitFor({ state: 'visible' });
  const state = await trigger.getAttribute('data-state');
  if (state !== 'open') {
    await trigger.click();
  }
};

const isTriggerShowingOption = async (
  trigger: ReturnType<Page['locator']>,
  optionText: string | RegExp,
) => {
  const triggerText = (await trigger.textContent()) ?? '';
  if (typeof optionText === 'string') {
    return triggerText.includes(optionText);
  }
  return optionText.test(triggerText);
};

const changePaymentMethod = async (page: Page, optionText: string | RegExp) => {
  const trigger = page.locator('#paymentMethodCode');
  await trigger.click();
  await page.getByRole('option', { name: optionText }).click();
};

const selectTransporter = async (page: Page, optionText: string | RegExp) => {
  const trigger = page.locator('#transporterCode');
  await trigger.waitFor({ state: 'visible' });
  await expect(trigger).toBeEnabled();
  if (await isTriggerShowingOption(trigger, optionText)) {
    return;
  }
  await trigger.click();
  const option = page.getByRole('option', { name: optionText }).first();
  await option.waitFor({ state: 'visible' });
  await option.click({ force: true });
  await expect(trigger).toContainText(optionText);
};

const selectDeliveryTime = async (page: Page, optionText: string | RegExp) => {
  const trigger = page.locator('#deliveryTimeCode');
  await trigger.waitFor({ state: 'visible' });
  await expect(trigger).toBeEnabled();
  if (await isTriggerShowingOption(trigger, optionText)) {
    return;
  }
  await trigger.click();
  const option = page.getByRole('option', { name: optionText }).first();
  await option.waitFor({ state: 'visible' });
  await option.click({ force: true });
  await expect(trigger).toContainText(optionText);
};

test.describe('Orders Update', () => {
  test('Can update by changing item quantity and payment method', async ({ page, context }) => {
    const mockController = await bootstrapOrderUpdatePage(context, page);

    await page.locator('#updateOrderItems\\.0\\.qtyOrder').fill('3');
    await changePaymentMethod(page, /Cash on Delivery/);
    await ensureShippingSectionOpen(page);
    await selectTransporter(page, /Sagawa Express/);
    await selectDeliveryTime(page, /Morning/);

    // because quantity was changed
    await page.getByRole('button', { name: 'Save' }).click();

    // Handle the amount change confirmation dialog
    const confirmButton = page.getByRole('button', { name: 'Save' }).last();
    await confirmButton.waitFor({ state: 'visible' });

    await Promise.all([
      page.waitForRequest(
        (req) =>
          /\/ec-orders\/update$/.test(new URL(req.url()).pathname) && req.method() === 'POST',
      ),
      confirmButton.click(),
    ]);

    await expect(page.getByText('Order updated')).toBeVisible();
    expect(mockController.getUpdateOrderCallCount()).toBe(1);
  });

  test('When quantity is empty, the update is blocked by validation', async ({ page, context }) => {
    const mockController = await bootstrapOrderUpdatePage(context, page);

    await page.locator('#updateOrderItems\\.0\\.qtyOrder').fill('');
    await page.getByRole('button', { name: 'Save' }).click();

    await expectValidationMessage(page, 'Quantity is required');
    expect(mockController.getUpdateOrderCallCount()).toBe(0);
  });
});
