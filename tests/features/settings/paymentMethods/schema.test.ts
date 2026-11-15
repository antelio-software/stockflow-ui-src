import type { TFunction } from 'i18next';
import { paymentMethodsCreateFormSchema } from '../../../../src/features/settings/paymentMethods/form';

const t = ((key: string) => key) as TFunction;

const schema = () => paymentMethodsCreateFormSchema(t);

const validData = () => ({
  custShopCode: 'SHOP-001',
  paymentMethodNameFrom: 'Credit Card',
  paymentMethodCodeTo: 'CREDIT',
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

describe('paymentMethodsCreateFormSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });

  describe('Shop Code', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), custShopCode: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'custShopCode')).toBe(true);
    });
  });

  describe('Payment Method name (paymentMethodNameFrom)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), paymentMethodNameFrom: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'paymentMethodNameFrom')).toBe(true);
    });

    it('Error if only whitespace (trimmed)', async () => {
      const data = { ...validData(), paymentMethodNameFrom: '   ' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'paymentMethodNameFrom')).toBe(true);
    });

    it('Passes if within 100 characters', async () => {
      const data = {
        ...validData(),
        paymentMethodNameFrom: 'a'.repeat(100),
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if over 100 characters', async () => {
      const data = {
        ...validData(),
        paymentMethodNameFrom: 'a'.repeat(101),
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'paymentMethodNameFrom')).toBe(true);
    });
  });

  describe('Payment Method code (paymentMethodCodeTo)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), paymentMethodCodeTo: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'paymentMethodCodeTo')).toBe(true);
    });
  });
});
