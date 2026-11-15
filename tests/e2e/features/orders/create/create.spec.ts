import { type BrowserContext, type Page, expect, test } from '@playwright/test';
import { seedAuthStorage } from '../../../shared/auth';
import {
  expectValidationMessage,
  selectComboboxOptionByLabel,
  setSwitchState,
  waitForOrderCreateForm,
} from '../../../shared/ui/formHelpers';
import {
  type OrderCreateMockController,
  type OrderCreateMockOptions,
  setupOrderCreateMocks,
} from './setupMocks';

const ORDER_CREATE_PATH = '/orders/create';

const bootstrapOrderCreatePage = async (
  context: BrowserContext,
  page: Page,
  options?: OrderCreateMockOptions,
): Promise<OrderCreateMockController> => {
  const mockController = await setupOrderCreateMocks(context, options);
  await seedAuthStorage(page);
  await page.goto(ORDER_CREATE_PATH);
  await waitForOrderCreateForm(page);
  return mockController;
};

const formatDateForDatePicker = async (page: Page, date: Date) => {
  return page.evaluate(
    ({ year, month, day }) => {
      return new Date(year, month, day).toLocaleDateString();
    },
    {
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
    },
  );
};

const selectDateFromPicker = async (page: Page, fieldId: string, date = new Date()) => {
  const dataDayValue = await formatDateForDatePicker(page, date);
  await page.locator(`#${fieldId}`).click();
  await page.locator(`[data-day="${dataDayValue}"]`).first().click();
};

const selectShop = async (page: Page) => {
  const trigger = page.locator('#custShopCode');
  await expect(trigger).toBeEnabled();
  await trigger.click();
  await page.getByRole('option', { name: /Playlight Store/ }).click();
};

const waitForOrderItemsLoaded = async (page: Page) => {
  await page.getByText('Item Details').first().waitFor();
};

const waitForTransporterField = async (page: Page) => {
  const trigger = page.locator('#transporterCode');
  await trigger.waitFor({ state: 'visible' });
  await expect(trigger).toBeEnabled();
};

const ensureOrderItemPanelOpen = async (page: Page) => {
  const trigger = page.getByRole('button', { name: /Item Details/ }).first();
  await trigger.waitFor({ state: 'visible' });
  const currentState = await trigger.getAttribute('data-state');
  if (currentState !== 'open') {
    await trigger.click();
  }
};

const selectPaymentMethod = async (page: Page) => {
  await page.locator('#paymentMethodCode').click();
  await page.getByRole('option', { name: 'Credit Card' }).click();
};

const selectTransporter = async (page: Page, optionLabel = 'Yamato Transport TA-Q-BIN') => {
  await waitForTransporterField(page);
  const trigger = page.locator('#transporterCode');
  await trigger.click();
  const option = page.getByRole('option', { name: optionLabel });
  await option.waitFor();
  await option.click();
  await expect(trigger).toContainText(optionLabel);
};

const fillOrderingBasics = async (page: Page) => {
  await selectDateFromPicker(page, 'dateOrder');
  await page.locator('#orderNo').fill(`E2E-ORDER-${Date.now().toString(36).toUpperCase()}`);
  await selectShop(page);
};

const selectOrderItemCode = async (page: Page, itemNo = 'SKU-001') => {
  await waitForOrderItemsLoaded(page);
  await ensureOrderItemPanelOpen(page);
  const itemNoTrigger = page.getByRole('button', { name: 'Enter code' }).first();
  await itemNoTrigger.click();
  await page.getByRole('option', { name: itemNo }).click();
};

const fillOrderItemsSection = async (page: Page, options?: { withUnitPrice?: boolean }) => {
  await selectOrderItemCode(page);
  await page.locator('#ecOrderItems\\.0\\.qtyOrder').fill('2');
  if (options?.withUnitPrice) {
    await page.locator('#ecOrderItems\\.0\\.unitPrice').fill('1000');
  }
  await selectPaymentMethod(page);
};

const fillShippingCustomerFields = async (page: Page, options?: { copyToOrderer?: boolean }) => {
  await page.locator('#shippingName').fill('Delivery Taro');
  await page.locator('#shippingZipCode').fill('1500001');
  await page.locator('#shippingZipCode').blur();
  // Wait for zipcloud auto-fill to populate prefecture and address via setValue
  await expect(page.locator('input[name="shippingPrefName"]')).toHaveValue('Tokyo');
  // Overwrite auto-filled address to ensure form value is explicitly set (clears validation errors)
  await page.locator('#shippingAddress1').fill('Shibuya-ku Jingumae 1-1-1');
  await page.locator('#shippingPhone').fill('0312345678');
  if (options?.copyToOrderer) {
    await page.getByRole('button', { name: 'Reflect in orderer info' }).click();
  }
};

const fillOrdererCustomerFields = async (page: Page) => {
  await page.locator('#orderName').fill('Order Taro');
  await page.locator('#orderZipCode').fill('1500001');
  await page.locator('#orderZipCode').blur();
  // Wait for zipcloud auto-fill to populate prefecture and address via setValue
  await expect(page.locator('input[name="orderPrefName"]')).toHaveValue('Tokyo');
  // Overwrite auto-filled address to ensure form value is explicitly set (clears validation errors)
  await page.locator('#orderAddress1').fill('Shibuya-ku Jingumae 2-2-2');
  await page.locator('#orderPhone').fill('0312349999');
};

const fillCustomerSection = async (page: Page) => {
  await fillShippingCustomerFields(page, { copyToOrderer: true });
  await fillOrdererCustomerFields(page);
};

const switchToOverseasForm = async (page: Page) => {
  await page.getByRole('button', { name: /Overseas Shipping/ }).click();
};

const fillOverseasCustomerSection = async (page: Page) => {
  await switchToOverseasForm(page);
  await selectComboboxOptionByLabel(page, 'Country', /\[US\]/);
  await page.locator('#shippingName').fill('International Delivery');
  await page.locator('#shippingZipCode').fill('90210');
  await page.locator('#shippingPrefName').fill('California');
  await page.locator('#shippingAddress1').fill('123 Overseas St');
  await page.locator('#shippingPhone').fill('0123456789');
  await page.locator('#orderName').fill('International Order');
  await page.locator('#orderZipCode').fill('90210');
  await page.locator('#orderPrefName').fill('California');
  await page.locator('#orderAddress1').fill('987 Order Ave');
  await page.locator('#orderPhone').fill('0987654321');
};

const fillOrderCreateRequiredFields = async (page: Page) => {
  await fillOrderingBasics(page);
  await fillOrderItemsSection(page);
  await fillCustomerSection(page);
  await selectTransporter(page);
  await expect(page.getByText('The delivery method is invalid')).toHaveCount(0);
};

const submitOrderCreateForm = async (page: Page) => {
  await page.getByRole('button', { name: 'Save' }).click();
};

test.describe('Order Create - Required fields ui', () => {
  test('Scenario A: Register successfully with required fields only', async ({ page, context }) => {
    const mockController = await bootstrapOrderCreatePage(context, page);
    await fillOrderCreateRequiredFields(page);
    await submitOrderCreateForm(page);

    await expect(page).toHaveURL(/\/orders$/);
    expect(mockController.getPostOrderCallCount()).toBe(1);
  });

  test('Scenario B: When required fields are missing, submission is blocked by validation', async ({
    page,
    context,
  }) => {
    const mockController = await bootstrapOrderCreatePage(context, page);
    await waitForOrderItemsLoaded(page);
    await waitForTransporterField(page);
    await ensureOrderItemPanelOpen(page);
    const qtyField = page.locator('#ecOrderItems\\.0\\.qtyOrder');
    await qtyField.fill('');
    await qtyField.blur();
    await submitOrderCreateForm(page);

    await expectValidationMessage(page, 'Order Date is required');
    await expectValidationMessage(page, 'Order Number is required');
    await expectValidationMessage(page, 'Shop is required');
    await ensureOrderItemPanelOpen(page);
    await expectValidationMessage(page, 'Item Code is required');
    await expectValidationMessage(page, 'Quantity is required');
    await expectValidationMessage(page, 'Delivery Method is required');
    await expect(page.getByText('Name is required')).toHaveCount(2);
    await expect(page.getByText('Postal Code is required')).toHaveCount(2);
    await expect(page.getByText('Prefecture is required')).toHaveCount(2);
    await expect(page.getByText('Address 1 is required')).toHaveCount(2);
    await expect(page.getByText('Phone Number is required')).toHaveCount(2);
    expect(mockController.getPostOrderCallCount()).toBe(0);

    await fillShippingCustomerFields(page);
    await expect(page.getByText('Name is required')).toHaveCount(1);
    await expect(page.getByText('Postal Code is required')).toHaveCount(1);
    await expect(page.getByText('Prefecture is required')).toHaveCount(2);
    await expect(page.getByText('Address 1 is required')).toHaveCount(1);
    await expect(page.getByText('Phone Number is required')).toHaveCount(1);

    await fillOrdererCustomerFields(page);
    await expect(page.getByText('Name is required')).toHaveCount(0);
    await expect(page.getByText('Postal Code is required')).toHaveCount(0);
    await expect(page.getByText('Prefecture is required')).toHaveCount(2);
    await expect(page.getByText('Address 1 is required')).toHaveCount(0);
    await expect(page.getByText('Phone Number is required')).toHaveCount(0);

    await selectDateFromPicker(page, 'dateOrder');
    await expect(page.getByText('Order Date is required')).toHaveCount(0);

    await page.locator('#orderNo').fill('ORDER-B-001');
    await expect(page.getByText('Order Number is required')).toHaveCount(0);

    await selectShop(page);
    await expect(page.getByText('Shop is required')).toHaveCount(0);

    const itemCodeField = page.locator('input[name="ecOrderItems.0.ecItemNo"]');
    await itemCodeField.blur();
    await expectValidationMessage(page, 'Item Code is required');

    await page.locator('#ecOrderItems\\.0\\.qtyOrder').fill('1');
    await expect(page.getByText('Quantity is required')).toHaveCount(0);

    await selectPaymentMethod(page);
    await expect(page.getByText('Select a payment method')).toHaveCount(0);

    await selectTransporter(page);
    await expect(page.getByText('Delivery Method is required')).toHaveCount(0);
    await expect(page.getByText('The delivery method is invalid')).toHaveCount(0);
  });

  test('Scenario C: Required fields added by toggles are also validated', async ({ page, context }) => {
    const mockController = await bootstrapOrderCreatePage(context, page);
    await fillOrderCreateRequiredFields(page);
    await setSwitchState(page, 'isIssueReceipt', true);
    await submitOrderCreateForm(page);

    await expect(page).toHaveURL(/\/orders$/);
    expect(mockController.getPostOrderCallCount()).toBe(1);
  });

  test('Scenario D: Can register with required input even in the international shipping form', async ({ page, context }) => {
    const mockController = await bootstrapOrderCreatePage(context, page);
    await fillOrderingBasics(page);
    await fillOrderItemsSection(page, { withUnitPrice: true });
    await fillOverseasCustomerSection(page);
    await selectTransporter(page);

    await submitOrderCreateForm(page);
    await expect(page).toHaveURL(/\/orders$/);
    expect(mockController.getPostOrderCallCount()).toBe(1);
  });
});
