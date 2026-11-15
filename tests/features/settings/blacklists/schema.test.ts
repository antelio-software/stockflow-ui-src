import type { TFunction } from 'i18next';
import {
  blacklistBulkRowSchema,
  blacklistCreateFormSchema,
} from '../../../../src/features/settings/blacklists/form';

const t = ((key: string) => key) as TFunction;

const createSchema = () => blacklistCreateFormSchema(t);
const bulkRowSchema = () => blacklistBulkRowSchema(t);

const validData = () => ({
  name: 'Taro Yamada',
  address: 'Tokyo Shibuya-ku',
  phone: '03-1234-5678',
  email: 'user@example.com',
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

describe('blacklistCreateFormSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(createSchema().validate(validData())).resolves.toBeDefined();
  });

  it('Validation passes if any one field is present (name only)', async () => {
    await expect(createSchema().validate({ name: 'Taro Yamada' })).resolves.toBeDefined();
  });

  it('Validation passes if any one field is present (email only)', async () => {
    await expect(createSchema().validate({ email: 'user@example.com' })).resolves.toBeDefined();
  });

  it('Validation passes if any one field is present (phone only, with hyphens)', async () => {
    await expect(createSchema().validate({ phone: '03-1234-5678' })).resolves.toBeDefined();
  });

  describe('Any one required (any-required)', () => {
    it('Error if all are empty', async () => {
      const data = { name: '', address: '', phone: '', email: '' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.message === 'setting.blacklists:newForm.toast.anyRequired')).toBe(
        true,
      );
    });
  });

  describe('Name (name)', () => {
    it('Passes if within 100 characters', async () => {
      const data = { ...validData(), name: 'a'.repeat(100) };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Error if over 100 characters', async () => {
      const data = { ...validData(), name: 'a'.repeat(101) };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'name')).toBe(true);
    });
  });

  describe('Address (address)', () => {
    it('Passes if within 200 characters', async () => {
      const data = { ...validData(), address: 'a'.repeat(200) };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Error if over 200 characters', async () => {
      const data = { ...validData(), address: 'a'.repeat(201) };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'address')).toBe(true);
    });
  });

  describe('Phone Number (phone)', () => {
    it('Passes if only digits and hyphens', async () => {
      const data = { ...validData(), phone: '09012345678' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Error if it contains letters', async () => {
      const data = { ...validData(), phone: '03-abc-0000' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'phone')).toBe(true);
    });
  });

  describe('Email (email)', () => {
    it('Error for an invalid format', async () => {
      const data = { ...validData(), email: 'not-an-email' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'email')).toBe(true);
    });
  });
});

describe('blacklistBulkRowSchema', () => {
  it('Validation passes with an empty object', async () => {
    await expect(bulkRowSchema().validate({})).resolves.toBeDefined();
  });

  it('Error if the phone has an invalid format', async () => {
    const data = { phone: 'invalid' };
    const errors = await getErrors(bulkRowSchema(), data);
    expect(errors.some((e) => e.path === 'phone')).toBe(true);
  });
});
