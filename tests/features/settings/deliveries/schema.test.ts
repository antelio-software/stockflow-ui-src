import type { TFunction } from 'i18next';
import {
  EC_CUSTOMER_ADDRESS_MAX_LENGTH,
  EC_CUSTOMER_CODE_MAX_LENGTH,
  EC_CUSTOMER_NAME_MAX_LENGTH,
  createEcCustomerSchema,
  deliveriesBulkRowSchema,
  updateEcCustomerSchema,
} from '../../../../src/features/settings/deliveries/components/form';

const t = ((key: string) => key) as TFunction;

const createSchema = () => createEcCustomerSchema(t);
const updateSchema = () => updateEcCustomerSchema(t);
const bulkSchema = () => deliveriesBulkRowSchema(t);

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

const validCreateData = () => ({
  ecCustomerCode: '',
  name: 'Taro Yamada',
  namePhonetic: '',
  zipCode: '1234567',
  prefName: 'Tokyo',
  address1: 'Chiyoda-ku 1-1-1',
  address2: '',
  address3: '',
  phone: '03-1234-5678',
  eMail: '',
  memo: '',
});

describe('createEcCustomerSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(createSchema().validate(validCreateData())).resolves.toBeDefined();
  });

  it('Passes even if the Postal Code has a hyphenated format', async () => {
    const data = { ...validCreateData(), zipCode: '123-4567' };
    await expect(createSchema().validate(data)).resolves.toBeDefined();
  });

  it('Passes if email is an empty string (converted to null)', async () => {
    const data = { ...validCreateData(), eMail: '' };
    const result = await createSchema().validate(data);
    expect(result).toMatchObject({ eMail: null });
  });

  describe('ecCustomerCode', () => {
    it('Manual registration (ID entered): passes even if ecCustomerCode is entered', async () => {
      const data = { ...validCreateData(), ecCustomerCode: 'EC-CUST-001' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Auto registration (no ID entered): passes even if ecCustomerCode is omitted', async () => {
      const data = { ...validCreateData() };
      (data as Partial<typeof data>).ecCustomerCode = undefined;
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it(`${EC_CUSTOMER_CODE_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validCreateData(),
        ecCustomerCode: 'a'.repeat(EC_CUSTOMER_CODE_MAX_LENGTH + 1),
      };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'ecCustomerCode')).toBe(true);
    });
  });

  describe('name', () => {
    it('Error if empty', async () => {
      const data = { ...validCreateData(), name: '' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'name')).toBe(true);
    });

    it(`${EC_CUSTOMER_NAME_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = { ...validCreateData(), name: 'a'.repeat(EC_CUSTOMER_NAME_MAX_LENGTH + 1) };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'name')).toBe(true);
    });
  });

  describe('namePhonetic', () => {
    it('Passes if only letters, digits, and spaces', async () => {
      const data = { ...validCreateData(), namePhonetic: 'Yamada Taro 123' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Passes if it contains hyphens and apostrophes', async () => {
      const data = { ...validCreateData(), namePhonetic: "O'Neil-Yamada" };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Passes if it contains multiple words and digits', async () => {
      const data = { ...validCreateData(), namePhonetic: 'Yamada Taro Jr 123' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even if empty (optional field)', async () => {
      const data = { ...validCreateData(), namePhonetic: '' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even if unspecified', async () => {
      const data = { ...validCreateData(), namePhonetic: undefined };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Error if it contains symbols', async () => {
      const data = { ...validCreateData(), namePhonetic: 'abc!@#' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'namePhonetic')).toBe(true);
    });

    it('Error if only whitespace', async () => {
      const data = { ...validCreateData(), namePhonetic: '   ' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'namePhonetic')).toBe(true);
    });

    it(`${EC_CUSTOMER_NAME_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validCreateData(),
        namePhonetic: 'a'.repeat(EC_CUSTOMER_NAME_MAX_LENGTH + 1),
      };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'namePhonetic')).toBe(true);
    });
  });

  describe('zipCode', () => {
    it('Error if empty', async () => {
      const data = { ...validCreateData(), zipCode: '' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'zipCode')).toBe(true);
    });

    it('Error for an invalid format', async () => {
      const data = { ...validCreateData(), zipCode: '12-34567' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'zipCode')).toBe(true);
    });
  });

  describe('prefName', () => {
    it('Error if empty', async () => {
      const data = { ...validCreateData(), prefName: '' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'prefName')).toBe(true);
    });
  });

  describe('address1', () => {
    it('Error if empty', async () => {
      const data = { ...validCreateData(), address1: '' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'address1')).toBe(true);
    });

    it(`${EC_CUSTOMER_ADDRESS_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validCreateData(),
        address1: 'a'.repeat(EC_CUSTOMER_ADDRESS_MAX_LENGTH + 1),
      };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'address1')).toBe(true);
    });
  });

  describe('address2', () => {
    it('Validation passes even if empty (optional field)', async () => {
      const data = { ...validCreateData(), address2: '' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even if unspecified', async () => {
      const data = { ...validCreateData(), address2: undefined };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it(`${EC_CUSTOMER_ADDRESS_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validCreateData(),
        address2: 'a'.repeat(EC_CUSTOMER_ADDRESS_MAX_LENGTH + 1),
      };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'address2')).toBe(true);
    });
  });

  describe('address3', () => {
    it('Validation passes even if empty (optional field)', async () => {
      const data = { ...validCreateData(), address3: '' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even if unspecified', async () => {
      const data = { ...validCreateData(), address3: undefined };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it(`${EC_CUSTOMER_ADDRESS_MAX_LENGTH}Error if it exceeds the character limit`, async () => {
      const data = {
        ...validCreateData(),
        address3: 'a'.repeat(EC_CUSTOMER_ADDRESS_MAX_LENGTH + 1),
      };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'address3')).toBe(true);
    });
  });

  describe('phone', () => {
    it('Error if empty', async () => {
      const data = { ...validCreateData(), phone: '' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'phone')).toBe(true);
    });

    it('Error if it contains symbols', async () => {
      const data = { ...validCreateData(), phone: '03-abc-0000' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'phone')).toBe(true);
    });
  });

  describe('eMail', () => {
    it('Passes if the format is valid', async () => {
      const data = { ...validCreateData(), eMail: 'user@example.com' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Error for an invalid format', async () => {
      const data = { ...validCreateData(), eMail: 'not-an-email' };
      const errors = await getErrors(createSchema(), data);
      expect(errors.some((e) => e.path === 'eMail')).toBe(true);
    });
  });

  describe('memo', () => {
    it('Validation passes even if empty (optional field)', async () => {
      const data = { ...validCreateData(), memo: '' };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even if unspecified', async () => {
      const data = { ...validCreateData(), memo: undefined };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });

    it('Passes even with a long string (no character limit)', async () => {
      const data = { ...validCreateData(), memo: 'a'.repeat(1000) };
      await expect(createSchema().validate(data)).resolves.toBeDefined();
    });
  });
});

describe('updateEcCustomerSchema', () => {
  const validUpdateData = () => ({
    ...validCreateData(),
    updateDateTime: '2026-01-01T00:00:00Z',
  });

  it('Validation passes with valid data', async () => {
    await expect(updateSchema().validate(validUpdateData())).resolves.toBeDefined();
  });

  it('Error if updateDateTime is empty', async () => {
    const data = { ...validUpdateData(), updateDateTime: '' };
    const errors = await getErrors(updateSchema(), data);
    expect(errors.some((e) => e.path === 'updateDateTime')).toBe(true);
  });

  it('Create-side validation is also enabled (error if name is empty)', async () => {
    const data = { ...validUpdateData(), name: '' };
    const errors = await getErrors(updateSchema(), data);
    expect(errors.some((e) => e.path === 'name')).toBe(true);
  });
});

describe('deliveriesBulkRowSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(bulkSchema().validate(validCreateData())).resolves.toBeDefined();
  });

  it('Error if name is empty', async () => {
    const errors = await getErrors(bulkSchema(), { ...validCreateData(), name: '' });
    expect(errors.some((e) => e.path === 'name')).toBe(true);
  });

  it('Error if zipCode is empty', async () => {
    const errors = await getErrors(bulkSchema(), { ...validCreateData(), zipCode: '' });
    expect(errors.some((e) => e.path === 'zipCode')).toBe(true);
  });

  it('Error if phone is empty', async () => {
    const errors = await getErrors(bulkSchema(), { ...validCreateData(), phone: '' });
    expect(errors.some((e) => e.path === 'phone')).toBe(true);
  });
});
