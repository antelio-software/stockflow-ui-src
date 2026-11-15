import type { TFunction } from 'i18next';
import { importSettingEditSchema } from '../../../../src/features/settings/importSettings/form';

const t = ((key: string) => key) as TFunction;

const schema = () => importSettingEditSchema(t);

const validFormatSetItem = () => ({
  layoutOrder: 1,
  dbColumnName: 'itemNo',
  csvColumnName: 'Item Number',
  fixedValue: null,
  joinPreviousFieldFlag: null,
  joinText: null,
});

const validData = () => ({
  custShopCode: 'SHOP-001',
  importFormatname: 'Test format',
  systemMemo: '',
  csvSeparateType: 'c' as const,
  headerColumnTextFlag: false,
  sameSKUImportFlag: false,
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

describe('importSettingEditSchema', () => {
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

  describe('Format name (importFormatname)', () => {
    it('Error if empty', async () => {
      const data = { ...validData(), importFormatname: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'importFormatname')).toBe(true);
    });

    it('Passes if within 100 characters', async () => {
      const data = { ...validData(), importFormatname: 'a'.repeat(100) };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if over 100 characters', async () => {
      const data = { ...validData(), importFormatname: 'a'.repeat(101) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'importFormatname')).toBe(true);
    });
  });

  describe('Memo (systemMemo)', () => {
    it('Validation passes even if empty', async () => {
      const data = { ...validData(), systemMemo: '' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Validation passes even with null', async () => {
      const data = { ...validData(), systemMemo: null };
      await expect(schema().validate(data)).resolves.toBeDefined();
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
    it('Validation passes even with an empty array', async () => {
      const data = { ...validData(), formatSet: [] };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes with multiple items', async () => {
      const data = {
        ...validData(),
        formatSet: [
          validFormatSetItem(),
          { ...validFormatSetItem(), layoutOrder: 2, dbColumnName: 'itemName' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if layoutOrder is not specified', async () => {
      const data = {
        ...validData(),
        formatSet: [{ ...validFormatSetItem(), layoutOrder: undefined }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('layoutOrder'))).toBe(true);
    });

    it('Error if dbColumnName is not specified', async () => {
      const data = {
        ...validData(),
        formatSet: [{ ...validFormatSetItem(), dbColumnName: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('dbColumnName'))).toBe(true);
    });
  });
});
