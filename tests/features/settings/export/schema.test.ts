import type { TFunction } from 'i18next';
import { exportCreateSchema } from '../../../../src/features/settings/export/form';

const t = ((key: string) => key) as TFunction;

const schema = () => exportCreateSchema(t);

const validFormatSetItem = () => ({
  csvColumnName: 'Item Number',
  dbColumnName: 'itemNo',
  fixedValue: null,
});

const validData = () => ({
  exportFormatType: 'Order' as const,
  exportFormatName: 'Test format',
  systemMemo: '',
  characterEncoding: 'utf-8' as const,
  csvSeparateType: 'c' as const,
  formatSet: [validFormatSetItem()],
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

describe('exportCreateSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });

  describe('Export type (exportFormatType)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), exportFormatType: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'exportFormatType')).toBe(true);
    });

    it('Error for an invalid value', async () => {
      const data = { ...validData(), exportFormatType: 'InvalidType' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'exportFormatType')).toBe(true);
    });

    it.each(['Order', 'ItemPO', 'Inventory', 'DeliveryInstruction'] as const)(
      'Passes with %s',
      async (type) => {
        const data = { ...validData(), exportFormatType: type };
        await expect(schema().validate(data)).resolves.toBeDefined();
      },
    );
  });

  describe('Format name (exportFormatName)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), exportFormatName: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'exportFormatName')).toBe(true);
    });

    it('Passes if within 100 characters', async () => {
      const data = { ...validData(), exportFormatName: 'a'.repeat(100) };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if over 100 characters', async () => {
      const data = { ...validData(), exportFormatName: 'a'.repeat(101) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'exportFormatName')).toBe(true);
    });
  });

  describe('Character encoding (characterEncoding)', () => {
    it.each(['utf-8', 'utf-16'] as const)('Passes with %s', async (enc) => {
      const data = { ...validData(), characterEncoding: enc };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error for an invalid value', async () => {
      const data = { ...validData(), characterEncoding: 'iso-8859-1' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'characterEncoding')).toBe(true);
    });
  });

  describe('CSV delimiter (csvSeparateType)', () => {
    it('Passes with comma ("c")', async () => {
      const data = { ...validData(), csvSeparateType: 'c' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes with tab ("t")', async () => {
      const data = { ...validData(), csvSeparateType: 't' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error for an invalid value', async () => {
      const data = { ...validData(), csvSeparateType: 'x' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'csvSeparateType')).toBe(true);
    });
  });

  describe('Format set (formatSet)', () => {
    it('Error for an empty array (at least 1 required)', async () => {
      const data = { ...validData(), formatSet: [] };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'formatSet')).toBe(true);
    });

    it('Error if csvColumnName is empty', async () => {
      const data = {
        ...validData(),
        formatSet: [{ ...validFormatSetItem(), csvColumnName: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('csvColumnName'))).toBe(true);
    });

    it('Error if dbColumnName is empty', async () => {
      const data = {
        ...validData(),
        formatSet: [{ ...validFormatSetItem(), dbColumnName: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('dbColumnName'))).toBe(true);
    });

    it('fixedValue is required when dbColumnName is FixedValue', async () => {
      const data = {
        ...validData(),
        formatSet: [{ csvColumnName: 'Fixed column', dbColumnName: 'FixedValue', fixedValue: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('fixedValue'))).toBe(true);
    });

    it('Passes if dbColumnName is FixedValue and fixedValue is entered', async () => {
      const data = {
        ...validData(),
        formatSet: [{ csvColumnName: 'Fixed column', dbColumnName: 'FixedValue', fixedValue: 'ABC' }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes even if fixedValue is null when dbColumnName is not FixedValue', async () => {
      const data = {
        ...validData(),
        formatSet: [{ csvColumnName: 'Item Number', dbColumnName: 'itemNo', fixedValue: null }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });
});
