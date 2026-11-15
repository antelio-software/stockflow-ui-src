import type { TFunction } from 'i18next';
import {
  TRANSPORTER_NAME_FROM_MAX_LENGTH,
  createDeliveryMethodsCreateSchema,
} from '../../../../src/features/settings/deliveryMethods/form';

const t = ((key: string) => key) as TFunction;

const schema = () => createDeliveryMethodsCreateSchema(t);

const validData = () => ({
  custShopCode: 'SHOP-001',
  transporterNameFrom: 'Courier A',
  transporterCodeTo: 'YAMATO',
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

describe('createDeliveryMethodsCreateSchema', () => {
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

  describe('Origin name (transporterNameFrom)', () => {
    it('Validation passes even if empty (optional field)', async () => {
      const data = { ...validData(), transporterNameFrom: '' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even if unspecified', async () => {
      const data = { ...validData(), transporterNameFrom: undefined };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it(`${TRANSPORTER_NAME_FROM_MAX_LENGTH}Passes if within the character limit`, async () => {
      const data = {
        ...validData(),
        transporterNameFrom: 'a'.repeat(TRANSPORTER_NAME_FROM_MAX_LENGTH),
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it(`${TRANSPORTER_NAME_FROM_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validData(),
        transporterNameFrom: 'a'.repeat(TRANSPORTER_NAME_FROM_MAX_LENGTH + 1),
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'transporterNameFrom')).toBe(true);
    });
  });

  describe('Destination code (transporterCodeTo)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), transporterCodeTo: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'transporterCodeTo')).toBe(true);
    });
  });
});
