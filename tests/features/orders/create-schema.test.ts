import type { TFunction } from 'i18next';
import { createOrderSchema } from '../../../src/features/orders/form/order-create-form';
import { EC_ORDER_TRANSPORTER_CODE } from '../../../src/shared/constants/const';

const t = ((key: string) => key) as TFunction;

const VALID_TRANSPORTER = Object.values(EC_ORDER_TRANSPORTER_CODE)[0];
const VALID_TRANSPORTER_CODES = [
  ...Object.values(EC_ORDER_TRANSPORTER_CODE),
  '9001',
  '9002',
  '9003',
];
const VALID_DELIV_SLIP_CODES = ['method1', 'method2'];

const schema = () => createOrderSchema(t, VALID_TRANSPORTER_CODES, VALID_DELIV_SLIP_CODES);

const validItem = () => ({
  ecItemNo: 'ITEM-001',
  itemName: 'Test Item',
  qtyOrder: 1,
  unitPrice: 1000,
});

const validData = () => ({
  // basicInfo
  dateOrder: '2025-04-01',
  orderNo: 'ORD-001',
  custShopCode: 'S001',
  // items
  ecOrderItems: [validItem()],
  // payment
  amtPointUsing: '',
  amtDiscount: '',
  amtShippingCharge: '',
  amtCodCharge: '',
  paymentMethodCode: 'CR',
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
  transporterCode: VALID_TRANSPORTER,
  delivSlipIssueMethodCode: 'method1',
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

describe('createOrderSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });


  describe('Basic Info', () => {
    it('Error if the order date is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), dateOrder: '' });
      expect(errors.some((e) => e.path === 'dateOrder')).toBe(true);
    });

    it('Error if the order number is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), orderNo: '' });
      expect(errors.some((e) => e.path === 'orderNo')).toBe(true);
    });

    it('Error if the shop code is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), custShopCode: '' });
      expect(errors.some((e) => e.path === 'custShopCode')).toBe(true);
    });

    it('Error if the order number exceeds 50 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), orderNo: 'A'.repeat(51) });
      expect(errors.some((e) => e.path === 'orderNo')).toBe(true);
    });

    it('Passes if the order number is exactly 50 characters', async () => {
      const data = { ...validData(), orderNo: 'A'.repeat(50) };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the shop code exceeds 4 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), custShopCode: 'ABCDE' });
      expect(errors.some((e) => e.path === 'custShopCode')).toBe(true);
    });
  });


  describe('Item Details', () => {
    it('Error if there are 0 items', async () => {
      const errors = await getErrors(schema(), { ...validData(), ecOrderItems: [] });
      expect(errors.some((e) => e.path === 'ecOrderItems')).toBe(true);
    });

    it('Error if the item number is empty', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), ecItemNo: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('ecItemNo'))).toBe(true);
    });

    it('Error if the item number exceeds 100 characters', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), ecItemNo: 'A'.repeat(101) }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('ecItemNo'))).toBe(true);
    });

    it('Error if the quantity is an empty string', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), qtyOrder: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
    });

    it('Error if the quantity is 0 or less', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), qtyOrder: 0 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
    });

    it('Error if the quantity is a decimal', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), qtyOrder: 1.5 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyOrder'))).toBe(true);
    });

    it('Passes if the quantity is a positive integer', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), qtyOrder: 10 }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the unit price is negative', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), unitPrice: -1 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('unitPrice'))).toBe(true);
    });

    it('Passes if the unit price is 0', async () => {
      const data = {
        ...validData(),
        ecOrderItems: [{ ...validItem(), unitPrice: 0 }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Unit price is optional for domestic orders', async () => {
      const data = {
        ...validData(),
        toOverseas: false,
        ecOrderItems: [{ ecItemNo: 'ITEM-001', qtyOrder: 1 }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    describe('Unit price required validation for international orders', () => {
      it('Error if the unit price is not entered for an international order', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '12345',
          orderZipCode: '12345',
          ecOrderItems: [{ ecItemNo: 'ITEM-001', qtyOrder: 1, unitPrice: '' }],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('unitPrice'))).toBe(true);
      });

      it('Error if the unit price is null for an international order', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '12345',
          orderZipCode: '12345',
          ecOrderItems: [{ ecItemNo: 'ITEM-001', qtyOrder: 1, unitPrice: null }],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('unitPrice'))).toBe(true);
      });

      it('Passes if the unit price is entered for an international order', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '12345',
          orderZipCode: '12345',
          ecOrderItems: [{ ecItemNo: 'ITEM-001', qtyOrder: 1, unitPrice: 500 }],
        };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });

      it('For an international order, if the unit price of the 2nd item is not entered, an error appears on the 2nd item', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '12345',
          orderZipCode: '12345',
          ecOrderItems: [
            { ecItemNo: 'ITEM-001', qtyOrder: 1, unitPrice: 500 },
            { ecItemNo: 'ITEM-002', qtyOrder: 2, unitPrice: '' },
          ],
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path?.includes('[1].unitPrice'))).toBe(true);
      });
    });
  });


  describe('Payment Info', () => {
    it('Error if the payment method code is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), paymentMethodCode: '' });
      expect(errors.some((e) => e.path === 'paymentMethodCode')).toBe(true);
    });

    it('Error if the payment method code exceeds 4 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), paymentMethodCode: 'ABCDE' });
      expect(errors.some((e) => e.path === 'paymentMethodCode')).toBe(true);
    });

    it('Amount fields are all optional (passes even if empty)', async () => {
      const data = {
        ...validData(),
        amtPointUsing: '',
        amtDiscount: '',
        amtShippingCharge: '',
        amtCodCharge: '',
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes if a number is entered in an amount field', async () => {
      const data = {
        ...validData(),
        amtPointUsing: 100,
        amtDiscount: 200,
        amtShippingCharge: 500,
        amtCodCharge: 300,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes if 0 is entered in an amount field', async () => {
      const data = {
        ...validData(),
        amtPointUsing: 0,
        amtDiscount: 0,
        amtShippingCharge: 0,
        amtCodCharge: 0,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it.each([
      ['amtPointUsing', -1],
      ['amtDiscount', -100],
      ['amtShippingCharge', -500],
      ['amtCodCharge', -300],
    ] as const)('Error if %s is negative', async (field, value) => {
      const errors = await getErrors(schema(), { ...validData(), [field]: value });
      expect(errors.some((e) => e.path === field)).toBe(true);
    });
  });


  describe('Customer Info', () => {
    describe('Delivery destination required fields', () => {
      it.each([
        'shippingName',
        'shippingZipCode',
        'shippingPrefName',
        'shippingAddress1',
        'shippingPhone',
      ] as const)('Error if %s is empty', async (field) => {
        const errors = await getErrors(schema(), { ...validData(), [field]: '' });
        expect(errors.some((e) => e.path === field)).toBe(true);
      });
    });

    describe('Orderer required fields', () => {
      it.each([
        'orderName',
        'orderZipCode',
        'orderPrefName',
        'orderAddress1',
        'orderPhone',
      ] as const)('Error if %s is empty', async (field) => {
        const errors = await getErrors(schema(), { ...validData(), [field]: '' });
        expect(errors.some((e) => e.path === field)).toBe(true);
      });
    });

    describe('Character limits', () => {
      it.each([
        ['shippingName', 150],
        ['shippingNamePhonetic', 50],
        ['shippingPrefName', 20],
        ['shippingAddress1', 100],
        ['shippingAddress2', 100],
        ['shippingAddress3', 100],
        ['shippingPhone', 30],
        ['shippingFax', 30],
        ['shippingCompanyName', 40],
        ['orderName', 150],
        ['orderNamePhonetic', 50],
        ['orderPrefName', 20],
        ['orderAddress1', 100],
        ['orderAddress2', 100],
        ['orderAddress3', 100],
        ['orderPhone', 30],
        ['orderFax', 30],
        ['orderCompanyName', 40],
      ] as const)('Error if %s exceeds %i characters', async (field, max) => {
        const data = { ...validData(), [field]: 'a'.repeat(max + 1) };
        if (field === 'shippingPrefName' || field === 'orderPrefName') {
          Object.assign(data, {
            toOverseas: true,
            shippingZipCode: '12345',
            orderZipCode: '12345',
          });
        }
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === field)).toBe(true);
      });

      it('Error if shippingZipCode exceeds 10 characters', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '1'.repeat(11),
          orderZipCode: '12345',
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === 'shippingZipCode')).toBe(true);
      });

      it('Error if orderZipCode exceeds 10 characters', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '12345',
          orderZipCode: '1'.repeat(11),
        };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === 'orderZipCode')).toBe(true);
      });

      it('Error if orderEMail exceeds 300 characters', async () => {
        const data = { ...validData(), orderEMail: `${'a'.repeat(290)}@example.com` };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === 'orderEMail')).toBe(true);
      });

      it('error when orderEMail has an invalid format', async () => {
        const data = { ...validData(), orderEMail: 'invalid-email' };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === 'orderEMail')).toBe(true);
      });

      it('passes when orderEMail has a valid format', async () => {
        const data = { ...validData(), orderEMail: 'test@example.com' };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });
    });

    describe('Postal code format validation for domestic orders', () => {
      it('Error if the delivery destination postal code has an invalid format', async () => {
        const data = { ...validData(), toOverseas: false, shippingZipCode: 'ABCDEFG' };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === 'shippingZipCode')).toBe(true);
      });

      it('error when the orderer postal code has an invalid format', async () => {
        const data = { ...validData(), toOverseas: false, orderZipCode: '1234' };
        const errors = await getErrors(schema(), data);
        expect(errors.some((e) => e.path === 'orderZipCode')).toBe(true);
      });

      it('Passes with 7 digits without a hyphen', async () => {
        const data = {
          ...validData(),
          toOverseas: false,
          shippingZipCode: '1234567',
          orderZipCode: '7654321',
        };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });

      it('Passes with hyphenated XXX-XXXX', async () => {
        const data = {
          ...validData(),
          toOverseas: false,
          shippingZipCode: '123-4567',
          orderZipCode: '765-4321',
        };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });
    });

    describe('Skip postal code format validation for international orders', () => {
      it('The domestic postal code format is not needed for international orders', async () => {
        const data = {
          ...validData(),
          toOverseas: true,
          shippingZipCode: '90210',
          orderZipCode: 'SW1A 1AA',
        };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });
    });

    describe('Optional fields', () => {
      it('Passes even if phonetic name, address 2/3, FAX, company name, and email are all empty', async () => {
        const data = {
          ...validData(),
          shippingNamePhonetic: undefined,
          shippingAddress2: undefined,
          shippingAddress3: undefined,
          shippingFax: undefined,
          shippingCompanyName: undefined,
          orderNamePhonetic: undefined,
          orderAddress2: undefined,
          orderAddress3: undefined,
          orderFax: undefined,
          orderEMail: undefined,
          orderCompanyName: undefined,
        };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });
    });
  });


  describe('Delivery Info', () => {
    it('Error if the carrier code is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), transporterCode: '' });
      expect(errors.some((e) => e.path === 'transporterCode')).toBe(true);
    });

    it('Error if the carrier code is an invalid value', async () => {
      const errors = await getErrors(schema(), {
        ...validData(),
        transporterCode: 'INVALID_CODE',
      });
      expect(errors.some((e) => e.path === 'transporterCode')).toBe(true);
    });

    it('Passes if it is a valid value of EC_ORDER_TRANSPORTER_CODE', async () => {
      for (const code of Object.values(EC_ORDER_TRANSPORTER_CODE)) {
        const data = { ...validData(), transporterCode: code };
        await expect(schema().validate(data)).resolves.toBeDefined();
      }
    });

    it('Passes even with an Omakase Delivery code included in the master', async () => {
      for (const code of ['9001', '9002', '9003']) {
        const data = { ...validData(), transporterCode: code };
        await expect(schema().validate(data)).resolves.toBeDefined();
      }
    });

    it('A code not in the master is an error', async () => {
      const errors = await getErrors(schema(), {
        ...validData(),
        transporterCode: '9999',
      });
      expect(errors.some((e) => e.path === 'transporterCode')).toBe(true);
    });

    it('Error if the delivery slip issue method code is empty', async () => {
      const errors = await getErrors(schema(), {
        ...validData(),
        delivSlipIssueMethodCode: '',
      });
      expect(errors.some((e) => e.path === 'delivSlipIssueMethodCode')).toBe(true);
    });

    it('Error if the delivery slip issue method code is outside the allowed list', async () => {
      const errors = await getErrors(schema(), {
        ...validData(),
        delivSlipIssueMethodCode: 'invalid_method',
      });
      expect(errors.some((e) => e.path === 'delivSlipIssueMethodCode')).toBe(true);
    });

    it('Passes if the delivery slip issue method code is in the allowed list', async () => {
      const data = { ...validData(), delivSlipIssueMethodCode: 'method2' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Requested delivery date, buyer memo, etc. are optional', async () => {
      const data = {
        ...validData(),
        dateDesiredDelivery: undefined,
        deliveryTimeCode: undefined,
        orderMemo: undefined,
        shippingTagDescription: undefined,
        orderOptionNo: undefined,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    describe('Character limits', () => {
      it('Error if orderMemo exceeds 700 characters', async () => {
        const errors = await getErrors(schema(), { ...validData(), orderMemo: 'a'.repeat(701) });
        expect(errors.some((e) => e.path === 'orderMemo')).toBe(true);
      });

      it('Passes if orderMemo is exactly 700 characters', async () => {
        const data = { ...validData(), orderMemo: 'a'.repeat(700) };
        await expect(schema().validate(data)).resolves.toBeDefined();
      });

      it('Error if shippingTagDescription exceeds 200 characters', async () => {
        const errors = await getErrors(schema(), {
          ...validData(),
          shippingTagDescription: 'a'.repeat(201),
        });
        expect(errors.some((e) => e.path === 'shippingTagDescription')).toBe(true);
      });

      it('Error if orderOptionNo exceeds 6 characters', async () => {
        const errors = await getErrors(schema(), { ...validData(), orderOptionNo: 'ABCDEFG' });
        expect(errors.some((e) => e.path === 'orderOptionNo')).toBe(true);
      });

      it('Error if shippingCountryCode exceeds 20 characters', async () => {
        const errors = await getErrors(schema(), {
          ...validData(),
          shippingCountryCode: 'A'.repeat(21),
        });
        expect(errors.some((e) => e.path === 'shippingCountryCode')).toBe(true);
      });
    });
  });


  describe('Receipt', () => {
    it('Only isIssueReceipt is required (false passes)', async () => {
      const data = { ...validData(), isIssueReceipt: false };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Receipt-related fields are all optional', async () => {
      const data = {
        ...validData(),
        isIssueReceipt: true,
        receiptIssueDate: undefined,
        receiptAmount: undefined,
        receiptAddress: undefined,
        receiptTitle: undefined,
        receiptNote: undefined,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });
});
