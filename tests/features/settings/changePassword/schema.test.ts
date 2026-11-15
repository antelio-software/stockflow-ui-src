import type { TFunction } from 'i18next';
import { changePasswordSchema } from '../../../../src/features/settings/changePassword/form';

const t = ((key: string) => key) as TFunction;

const schema = () => changePasswordSchema(t);

const validData = () => ({
  currentPassword: 'Current@123',
  newPassword: 'NewPass@123',
  confirmPassword: 'NewPass@123',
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

describe('changePasswordSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });

  describe('Current password (currentPassword)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), currentPassword: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'currentPassword')).toBe(true);
    });
  });

  describe('New password (newPassword)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), newPassword: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'newPassword')).toBe(true);
    });

    it('error when fewer than 6 characters', async () => {
      const data = { ...validData(), newPassword: 'Ab1@x' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'newPassword')).toBe(true);
    });

    it('passes with exactly 6 characters', async () => {
      const data = { ...validData(), newPassword: 'Ab1@xx', confirmPassword: 'Ab1@xx' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes at exactly 16 characters', async () => {
      const pw = 'Abcdefgh1234!@#$';
      const data = { ...validData(), newPassword: pw, confirmPassword: pw };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('error for 17 characters', async () => {
      const data = { ...validData(), newPassword: 'Abcdefgh1234!@#$X' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'newPassword')).toBe(true);
    });

    it('Passes if it contains letters, digits, and symbols', async () => {
      const data = { ...validData(), newPassword: 'Abc123!@', confirmPassword: 'Abc123!@' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if there are no symbols', async () => {
      const data = { ...validData(), newPassword: 'Abc12345' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'newPassword')).toBe(true);
    });

    it('Error if there are no digits', async () => {
      const data = { ...validData(), newPassword: 'Abcdef!@' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'newPassword')).toBe(true);
    });

    it('Error if there are no letters', async () => {
      const data = { ...validData(), newPassword: '123456!@' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'newPassword')).toBe(true);
    });
  });

  describe('New password (confirmation) (confirmPassword)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), confirmPassword: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'confirmPassword')).toBe(true);
    });

    it('error when exceeding 16 characters', async () => {
      const data = { ...validData(), confirmPassword: 'Abcdefghij1234@XYZ' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'confirmPassword')).toBe(true);
    });

    it('Error if it does not match newPassword', async () => {
      const data = { ...validData(), confirmPassword: 'Different@123' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'confirmPassword')).toBe(true);
    });
  });
});
