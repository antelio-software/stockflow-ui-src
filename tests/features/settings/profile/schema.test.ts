import type { TFunction } from 'i18next';
import { profileFormSchema } from '../../../../src/features/settings/profile/form';

const t = ((key: string) => key) as TFunction;

const schema = () => profileFormSchema(t);

const validData = () => ({
  currentAccount: 'main',
  companyName: 'Test Co. Ltd.',
  companyCode: '1000',
  companyNamePhonetic: 'Test Company',
  billingName: 'Billing Test',
  postalCode: '1234567',
  prefecture: 'Tokyo',
  address1: 'Chiyoda-ku 1-1-1',
  address2: 'Building 101',
  phoneNumber: '03-1234-5678',
  email: 'test@example.com',
  deliveryManageFlag: true,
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

describe('profileFormSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });

  it('Passes even if postalCode is in hyphenated format', async () => {
    await expect(
      schema().validate({ ...validData(), postalCode: '123-4567' }),
    ).resolves.toBeDefined();
  });

  describe('Required fields', () => {
    it('Error if companyName is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), companyName: '' });
      expect(errors.some((e) => e.path === 'companyName')).toBe(true);
    });

    it('Error if companyCode is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), companyCode: '' });
      expect(errors.some((e) => e.path === 'companyCode')).toBe(true);
    });

    it('Error if companyNamePhonetic is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), companyNamePhonetic: '' });
      expect(errors.some((e) => e.path === 'companyNamePhonetic')).toBe(true);
    });

    it('Error if billingName is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), billingName: '' });
      expect(errors.some((e) => e.path === 'billingName')).toBe(true);
    });

    it('Error if postalCode is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), postalCode: '' });
      expect(errors.some((e) => e.path === 'postalCode')).toBe(true);
    });

    it('Error if prefecture is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), prefecture: '' });
      expect(errors.some((e) => e.path === 'prefecture')).toBe(true);
    });

    it('Error if address1 is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), address1: '' });
      expect(errors.some((e) => e.path === 'address1')).toBe(true);
    });

    it('Error if phoneNumber is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), phoneNumber: '' });
      expect(errors.some((e) => e.path === 'phoneNumber')).toBe(true);
    });

    it('Error if email is empty', async () => {
      const errors = await getErrors(schema(), { ...validData(), email: '' });
      expect(errors.some((e) => e.path === 'email')).toBe(true);
    });
  });

  describe('Character count / format', () => {
    it('companyName errors at 101 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), companyName: 'a'.repeat(101) });
      expect(errors.some((e) => e.path === 'companyName')).toBe(true);
    });

    it('companyNamePhonetic errors at 101 characters', async () => {
      const errors = await getErrors(schema(), {
        ...validData(),
        companyNamePhonetic: 'a'.repeat(101),
      });
      expect(errors.some((e) => e.path === 'companyNamePhonetic')).toBe(true);
    });

    it('Passes if companyNamePhonetic contains hyphens and apostrophes', async () => {
      await expect(
        schema().validate({ ...validData(), companyNamePhonetic: "O'Brien-Smith" }),
      ).resolves.toBeDefined();
    });

    it('Passes if companyNamePhonetic contains digits and spaces', async () => {
      await expect(
        schema().validate({ ...validData(), companyNamePhonetic: 'Test 123' }),
      ).resolves.toBeDefined();
    });

    it('Error if companyNamePhonetic contains symbols', async () => {
      const errors = await getErrors(schema(), { ...validData(), companyNamePhonetic: 'abc!@#' });
      expect(errors.some((e) => e.path === 'companyNamePhonetic')).toBe(true);
    });

    it('Error if companyNamePhonetic is only whitespace', async () => {
      const errors = await getErrors(schema(), { ...validData(), companyNamePhonetic: '   ' });
      expect(errors.some((e) => e.path === 'companyNamePhonetic')).toBe(true);
    });

    it('billingName errors at 101 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), billingName: 'a'.repeat(101) });
      expect(errors.some((e) => e.path === 'billingName')).toBe(true);
    });

    it('Error if postalCode has an invalid format', async () => {
      const errors = await getErrors(schema(), { ...validData(), postalCode: '12-34567' });
      expect(errors.some((e) => e.path === 'postalCode')).toBe(true);
    });

    it('address1 errors at 101 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), address1: 'a'.repeat(101) });
      expect(errors.some((e) => e.path === 'address1')).toBe(true);
    });

    it('Validation passes even if address2 is empty (optional field)', async () => {
      await expect(schema().validate({ ...validData(), address2: '' })).resolves.toBeDefined();
    });

    it('Validation passes even if address2 is unspecified', async () => {
      await expect(
        schema().validate({ ...validData(), address2: undefined }),
      ).resolves.toBeDefined();
    });

    it('address2 errors at 101 characters', async () => {
      const errors = await getErrors(schema(), { ...validData(), address2: 'a'.repeat(101) });
      expect(errors.some((e) => e.path === 'address2')).toBe(true);
    });

    it('Error if phoneNumber contains letters', async () => {
      const errors = await getErrors(schema(), { ...validData(), phoneNumber: '03-ABCD-5678' });
      expect(errors.some((e) => e.path === 'phoneNumber')).toBe(true);
    });

    it('Error if email has an invalid format', async () => {
      const errors = await getErrors(schema(), { ...validData(), email: 'invalid' });
      expect(errors.some((e) => e.path === 'email')).toBe(true);
    });
  });
});
