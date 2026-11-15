import type { TFunction } from 'i18next';
import {
  DELIVERY_TIME_NAME_FROM_MAX_LENGTH,
  createDeliveryTimesCreateSchema,
} from '../../../../src/features/settings/deliveryTimes/form';

const t = ((key: string) => key) as TFunction;

const schema = () => createDeliveryTimesCreateSchema(t);

const validData = () => ({
  custShopCode: 'SHOP-001',
  transporterCode: 'YAMATO',
  deliveryTimeNameFrom: 'Morning',
  deliveryTimeCodeTo: 'AM',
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

describe('createDeliveryTimesCreateSchema', () => {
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

  describe('Carrier code (transporterCode)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), transporterCode: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'transporterCode')).toBe(true);
    });
  });

  describe('Delivery time name (deliveryTimeNameFrom)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), deliveryTimeNameFrom: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'deliveryTimeNameFrom')).toBe(true);
    });

    it(`${DELIVERY_TIME_NAME_FROM_MAX_LENGTH}Passes if within the character limit`, async () => {
      const data = {
        ...validData(),
        deliveryTimeNameFrom: 'a'.repeat(DELIVERY_TIME_NAME_FROM_MAX_LENGTH),
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it(`${DELIVERY_TIME_NAME_FROM_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validData(),
        deliveryTimeNameFrom: 'a'.repeat(DELIVERY_TIME_NAME_FROM_MAX_LENGTH + 1),
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'deliveryTimeNameFrom')).toBe(true);
    });
  });

  describe('Delivery time code (deliveryTimeCodeTo)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), deliveryTimeCodeTo: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'deliveryTimeCodeTo')).toBe(true);
    });
  });
});
