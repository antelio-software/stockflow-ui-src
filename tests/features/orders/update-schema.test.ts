import type { TFunction } from 'i18next';
import { calculateOrderUpdateAmounts } from '../../../src/features/orders/components/orderUpdate/OrderUpdateItemsSection';
import { updateOrderSchema } from '../../../src/features/orders/form/order-update-form';

const t = ((key: string) => key) as TFunction;

const VALID_DELIV_SLIP_CODES = ['method1', 'method2'];

const schema = () => updateOrderSchema(t, VALID_DELIV_SLIP_CODES);

const existingItem = () => ({
  ecIdNo: 'EC-001',
  custOrderNo: 'CUST-001',
  qtyOrder: 2,
  originalQtyOrder: 2,
  isNew: false,
  siteAllocateState: 'Allocated',
  itemNo: 'ITEM-001',
  gtinCode: '1234567890',
  itemName: 'Test Item',
  unitPrice: 1000,
  qtySiteAllocate: 2,
  salesPageURL: null,
});

const newItem = () => ({
  ecIdNo: '',
  custOrderNo: '',
  qtyOrder: 1,
  originalQtyOrder: 0,
  isNew: true,
  siteAllocateState: '',
  itemNo: '',
  gtinCode: '',
  itemName: '',
  unitPrice: '',
  qtySiteAllocate: 0,
  salesPageURL: null,
});

const validData = () => ({
  // items
  updateOrderItems: [existingItem()],
  amtPurchaseTotal: 2000,
  amtPointUsing: 0,
  amtCouponUsing: 0,
  amtDiscount: 0,
  taxCost: 200,
  amtTotal: 2200,
  amtShippingCharge: 500,
  amtCodCharge: 0,
  amtWrappingCharge: 0,
  amtSundryCharge: 0,
  amtPaymentTotal: 2700,
  paymentMethodCode: 'CREDIT',
  cntPurchased: 1,
  cntSubscription: 0,
  // receipt
  isIssueReceipt: false,
  // customer (domestic)
  toOverseas: false,
  shippingName: 'Taro Test',
  shippingZipCode: '123-4567',
  shippingPrefName: 'Tokyo',
  shippingAddress1: 'Shibuya-ku 1-1-1',
  shippingPhone: '090-1234-5678',
  orderName: 'Orderer Taro',
  orderZipCode: '765-4321',
  orderPrefName: 'Osaka',
  orderAddress1: 'Osaka-shi 1-1-1',
  orderPhone: '080-1234-5678',
  // shipping
  transporterCode: '1001',
  delivSlipIssueMethodCode: 'method1',
  // wait
  waitForConfirmFlag: false,
});

const getErrors = async (
  s: { validate: (data: unknown, opts?: Record<string, unknown>) => Promise<unknown> },
  data: object,
) => {
  try {
    await s.validate(data, { abortEarly: false });
    return [];
  } catch (err: unknown) {
    const yupErr = err as { inner: { path: string; message: string }[] };
    return yupErr.inner.map((e) => ({ path: e.path, message: e.message }));
  }
};

describe('updateOrderSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });


  describe('Item Details', () => {
    it('Validation passes even with 0 items (min(0), unlike new creation)', async () => {
      const data = { ...validData(), updateOrderItems: [] };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('passes validation even with quantity 0 (unlike new creation, min(0) is used to support cancellation)', async () => {
      const data = {
        ...validData(),
        updateOrderItems: [{ ...existingItem(), qtyOrder: 0 }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if Quantity is negative', async () => {
      const data = {
        ...validData(),
        updateOrderItems: [{ ...existingItem(), qtyOrder: -1 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
    });

    it('Error if the quantity is a decimal', async () => {
      const data = {
        ...validData(),
        updateOrderItems: [{ ...existingItem(), qtyOrder: 1.5 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
    });

    it('Error if the quantity is an empty string', async () => {
      const data = {
        ...validData(),
        updateOrderItems: [{ ...existingItem(), qtyOrder: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
    });

    describe('Existing item (isNew: false)', () => {
      it('Error if ecIdNo is empty', async () => {
        const data = {
          ...validData(),
          updateOrderItems: [{ ...existingItem(), ecIdNo: '' }],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('ecIdNo'))).toBe(true);
      });

      it('Error if custOrderNo is empty', async () => {
        const data = {
          ...validData(),
          updateOrderItems: [{ ...existingItem(), custOrderNo: '' }],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('custOrderNo'))).toBe(true);
      });

      it('Error if itemNo is empty', async () => {
        const data = {
          ...validData(),
          updateOrderItems: [{ ...existingItem(), itemNo: '' }],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('itemNo'))).toBe(true);
      });
    });

    describe('Newly added item (isNew: true)', () => {
      it('Passes even if ecIdNo/custOrderNo/itemNo/gtinCode are empty (new ones need no identifier)', async () => {
        const data = {
          ...validData(),
          updateOrderItems: [newItem()],
        };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });

      it('Quantity is required even for new items', async () => {
        const data = {
          ...validData(),
          updateOrderItems: [{ ...newItem(), qtyOrder: '' }],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
      });
    });

    it('Passes with a mix of existing and new items', async () => {
      const data = {
        ...validData(),
        updateOrderItems: [existingItem(), newItem()],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });


  describe('Payment Info', () => {
    it('All amount fields are required (unlike new creation)', async () => {
      const amountFields = [
        'amtPurchaseTotal',
        'amtPointUsing',
        'amtCouponUsing',
        'amtDiscount',
        'taxCost',
        'amtTotal',
        'amtShippingCharge',
        'amtCodCharge',
        'amtWrappingCharge',
        'amtSundryCharge',
        'amtPaymentTotal',
        'cntPurchased',
        'cntSubscription',
      ];

      for (const field of amountFields) {
        const data = { ...validData(), [field]: undefined };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === field)).toBe(true);
      }
    });

    it('Error if the payment method code is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), paymentMethodCode: '' });
      expect(errors.some((e) => e.path === 'paymentMethodCode')).toBe(true);
    });
  });


  describe('Customer Info', () => {
    it('error when the postal code of a domestic order has an invalid format', async () => {
      const data = { ...validData(), toOverseas: false, shippingZipCode: 'INVALID' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'shippingZipCode')).toBe(true);
    });

    it('Postal Code format validation is skipped for overseas orders', async () => {
      const data = {
        ...validData(),
        toOverseas: true,
        shippingZipCode: '90210',
        orderZipCode: 'EC1A 1BB',
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });


  describe('Delivery Info', () => {
    it('Error if the carrier code is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), transporterCode: '' });
      expect(errors.some((e) => e.path === 'transporterCode')).toBe(true);
    });

    it('The update schema has no oneOf constraint on transporterCode (any string code is allowed)', async () => {
      const data = { ...validData(), transporterCode: 'CUSTOM_CARRIER' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the delivery slip issue method code is outside the allowed list', async () => {
      const errors = await getErrors(schema(), {
        ...validData(),
        delivSlipIssueMethodCode: 'invalid',
      });
      expect(errors.some((e) => e.path === 'delivSlipIssueMethodCode')).toBe(true);
    });

    it('Shipping label number is optional', async () => {
      const data = { ...validData(), transInvNo: undefined };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });


  describe('Shipment hold', () => {
    it('waitForConfirmFlag is required', async () => {
      const data = { ...validData(), waitForConfirmFlag: undefined };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'waitForConfirmFlag')).toBe(true);
    });

    it('Shipment hold reason is optional', async () => {
      const data = {
        ...validData(),
        waitForConfirmFlag: true,
        waitForConfirmReason: undefined,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });


  describe('Free field', () => {
    it('headText10 to 14 are all optional', async () => {
      const data = {
        ...validData(),
        headText10: undefined,
        headText11: undefined,
        headText12: undefined,
        headText13: undefined,
        headText14: undefined,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });
});

describe('calculateOrderUpdateAmounts', () => {
  it('consumption tax is not auto-calculated; the input value is used', () => {
    const result = calculateOrderUpdateAmounts({
      updateOrderItems: [{ unitPrice: 1000, qtyOrder: 2 } as never],
      amtPointUsing: 100,
      amtCouponUsing: 200,
      amtDiscount: 300,
      taxCost: 50,
      amtShippingCharge: 400,
      amtCodCharge: 10,
      amtWrappingCharge: 20,
      amtSundryCharge: 30,
    });

    expect(result.purchaseTotal).toBe(2000);
    expect(result.tax).toBe(50);
    expect(result.totalAmount).toBe(1450);
    expect(result.paymentTotal).toBe(1910);
  });

  it('consumption tax is calculated as 0 when not entered', () => {
    const result = calculateOrderUpdateAmounts({
      updateOrderItems: [{ unitPrice: 500, qtyOrder: 3 } as never],
      amtPointUsing: 0,
      amtCouponUsing: 0,
      amtDiscount: 0,
      taxCost: '',
      amtShippingCharge: 0,
      amtCodCharge: 0,
      amtWrappingCharge: 0,
      amtSundryCharge: 0,
    });

    expect(result.purchaseTotal).toBe(1500);
    expect(result.tax).toBe(0);
    expect(result.totalAmount).toBe(1500);
    expect(result.paymentTotal).toBe(1500);
  });
});
