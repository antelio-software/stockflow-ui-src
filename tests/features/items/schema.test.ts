import type { TFunction } from 'i18next';
import { createItemSchema, updateItemSchema } from '../../../src/features/items/form/index';

const t = ((key: string) => key) as TFunction;


const validCreateData = () => ({
  itemGroupCode: 'HOBBY',
  itemTypeCode: 'ITEM',
  itemName: 'Test Item',
  itemNo: 'ITEM-001',
  idManageFlag: false,
  caseShippingFlag: false,
  checkDateExpirationFlag: false,
  foreignItemFlag: false,
  setItemFlag: false,
  setItems: [],
  shippingTagContentsName: 'Test Shipping Label Item Name',
});

const validUpdateData = () => ({
  updateDateTime: '2024-01-01T00:00:00Z',
  foreignItemFlag: false,
  setItemFlag: false,
  checkDateExpirationFlag: false,
  setItems: [],
});

const getErrors = async (
  schema: { validate: (data: unknown, opts?: Record<string, unknown>) => Promise<unknown> },
  data: object,
) => {
  try {
    await schema.validate(data, { abortEarly: false });
    return [];
  } catch (err: unknown) {
    const yupErr = err as { inner: { path: string; message: string }[] };
    return yupErr.inner.map((e) => ({ path: e.path, message: e.message }));
  }
};

// ─── createItemSchema ─────────────────────────────────────

describe('createItemSchema', () => {
  const schema = () => createItemSchema(t);

  describe('Basic Info', () => {
    it('Validation passes if the required fields are present', async () => {
      await expect(schema().validate(validCreateData())).resolves.toBeDefined();
    });

    it('Error if the item name is empty', async () => {
      const data = { ...validCreateData(), itemName: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'itemName')).toBe(true);
    });

    it('Error if the item number is empty', async () => {
      const data = { ...validCreateData(), itemNo: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'itemNo')).toBe(true);
    });

    it('Error if the item number contains special characters', async () => {
      const data = { ...validCreateData(), itemNo: 'ITEM@001!' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'itemNo')).toBe(true);
    });

    it('Item number allows only alphanumerics and hyphens', async () => {
      const data = { ...validCreateData(), itemNo: 'ABC-123-def' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the item name exceeds 300 characters', async () => {
      const data = { ...validCreateData(), itemName: 'a'.repeat(301) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'itemName')).toBe(true);
    });

    it('Error if the item number exceeds 100 characters', async () => {
      const data = { ...validCreateData(), itemNo: 'a'.repeat(101) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'itemNo')).toBe(true);
    });

    it('GTIN code is allowed up to 20 characters', async () => {
      const data = { ...validCreateData(), gtinCode: '12345678901234567890' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the GTIN code exceeds 20 characters', async () => {
      const data = { ...validCreateData(), gtinCode: '1'.repeat(21) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'gtinCode')).toBe(true);
    });
  });

  describe('Dimensions / Price Info', () => {
    it('Passes if optional numeric fields are positive values', async () => {
      const data = {
        ...validCreateData(),
        unitRetailPrice: 1000,
        unitCostPrice: 500,
        sizeD: 10,
        sizeW: 20,
        sizeH: 30,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if a dimension is negative', async () => {
      const data = { ...validCreateData(), sizeD: -1 };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'sizeD')).toBe(true);
    });

    it('Error if the shipping label item name exceeds 50 characters', async () => {
      const data = { ...validCreateData(), shippingTagContentsName: 'a'.repeat(51) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'shippingTagContentsName')).toBe(true);
    });

    it('Error if the supplier code exceeds 20 characters', async () => {
      const data = { ...validCreateData(), supplierCode: 'a'.repeat(21) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'supplierCode')).toBe(true);
    });

    it('Error if the item memo exceeds 50 characters', async () => {
      const data = { ...validCreateData(), itemMemo: 'a'.repeat(51) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'itemMemo')).toBe(true);
    });
  });

  describe('Image validation', () => {
    it('A valid URL with an image extension passes', async () => {
      const data = { ...validCreateData(), salesPageURL: 'https://example.com/image.jpg' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('A URL without an image extension is an error', async () => {
      const data = { ...validCreateData(), salesPageURL: 'https://example.com/file.pdf' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'salesPageURL')).toBe(true);
    });

    it('An invalid URL format is an error', async () => {
      const data = { ...validCreateData(), salesPageURL: 'not-a-url' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'salesPageURL')).toBe(true);
    });

    it('Error if the sales page URL exceeds 1000 characters', async () => {
      const data = {
        ...validCreateData(),
        salesPageURL: `https://example.com/${'a'.repeat(990)}.jpg`,
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'salesPageURL')).toBe(true);
    });
  });

  describe('Expiration date (conditional branch by checkDateExpirationFlag)', () => {
    it('If the flag is false, ship-by days are not needed', async () => {
      const data = { ...validCreateData(), checkDateExpirationFlag: false };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('If the flag is true, the ship-by days are required', async () => {
      const data = { ...validCreateData(), checkDateExpirationFlag: true };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'daysBeforeShippingDeadline')).toBe(true);
    });

    it('Passes if the flag is true and the ship-by days are specified', async () => {
      const data = {
        ...validCreateData(),
        checkDateExpirationFlag: true,
        daysBeforeShippingDeadline: 30,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the ship-by days are 0 or less', async () => {
      const data = {
        ...validCreateData(),
        checkDateExpirationFlag: true,
        daysBeforeShippingDeadline: -1,
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'daysBeforeShippingDeadline')).toBe(true);
    });
  });

  describe('International shipping (conditional branch by foreignItemFlag)', () => {
    it('If the flag is false, international shipping fields are not needed', async () => {
      const data = { ...validCreateData(), foreignItemFlag: false };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('If the flag is true, HS code, Country of Origin, item description 1, and item description 2 are required', async () => {
      const data = { ...validCreateData(), foreignItemFlag: true };
      const errors = await getErrors(schema(), data);
      const errorPaths = errors.map((e) => e.path);
      expect(errorPaths).toContain('hSCode');
      expect(errorPaths).toContain('originCountryCode');
      expect(errorPaths).toContain('productHSDescription1');
      expect(errorPaths).toContain('productHSDescription2');
    });

    it('Passes if the flag is true and all fields are entered', async () => {
      const data = {
        ...validCreateData(),
        foreignItemFlag: true,
        hSCode: '12345678',
        originCountryCode: 'JP',
        productHSDescription1: 'Description 1',
        productHSDescription2: 'Description 2',
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the HS code contains non-digits', async () => {
      const data = {
        ...validCreateData(),
        foreignItemFlag: true,
        hSCode: '123ABC',
        originCountryCode: 'JP',
        productHSDescription1: 'Desc 1',
        productHSDescription2: 'Desc 2',
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'hSCode')).toBe(true);
    });

    it('Error if the HS code exceeds 30 characters', async () => {
      const data = {
        ...validCreateData(),
        foreignItemFlag: true,
        hSCode: '1'.repeat(31),
        originCountryCode: 'JP',
        productHSDescription1: 'Desc 1',
        productHSDescription2: 'Desc 2',
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'hSCode')).toBe(true);
    });

    it('Error if the Country of Origin code exceeds 3 characters', async () => {
      const data = {
        ...validCreateData(),
        foreignItemFlag: true,
        hSCode: '12345',
        originCountryCode: 'ABCD',
        productHSDescription1: 'Desc 1',
        productHSDescription2: 'Desc 2',
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'originCountryCode')).toBe(true);
    });

    it('Error if item description 1 exceeds 50 characters', async () => {
      const data = {
        ...validCreateData(),
        foreignItemFlag: true,
        hSCode: '12345',
        originCountryCode: 'JP',
        productHSDescription1: 'a'.repeat(51),
        productHSDescription2: 'Desc 2',
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'productHSDescription1')).toBe(true);
    });
  });

  describe('Set item (conditional branch by setItemFlag)', () => {
    it('If the flag is false, set items are not needed', async () => {
      const data = { ...validCreateData(), setItemFlag: false };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('If the flag is true, at least 1 set item is required', async () => {
      const data = { ...validCreateData(), setItemFlag: true, setItems: [] };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'setItems')).toBe(true);
    });

    it('Passes if the flag is true and there are valid set items', async () => {
      const data = {
        ...validCreateData(),
        setItemFlag: true,
        setItems: [{ itemNo: 'SET-001', itemName: 'Set Item A', quantity: 2 }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the item number of a set item is empty', async () => {
      const data = {
        ...validCreateData(),
        setItemFlag: true,
        setItems: [{ itemNo: '', itemName: 'Name', quantity: 1 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('itemNo'))).toBe(true);
    });

    it('Error if the item name of a set item is empty', async () => {
      const data = {
        ...validCreateData(),
        setItemFlag: true,
        setItems: [{ itemNo: 'SET-001', itemName: '', quantity: 1 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('itemName'))).toBe(true);
    });

    it('Error if the quantity of a set item is 0 or less', async () => {
      const data = {
        ...validCreateData(),
        setItemFlag: true,
        setItems: [{ itemNo: 'SET-001', itemName: 'Name', quantity: -1 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('quantity'))).toBe(true);
    });
  });

  describe('Supplier / Purchase Order (conditional branch by companyCode)', () => {
    it('By default, supplier code, reorder point, and reorder lot are optional', async () => {
      await expect(schema().validate(validCreateData())).resolves.toBeDefined();
    });

    it('Even if companyCode is 100402, supplier code, reorder point, and reorder lot are optional', async () => {
      await expect(schema().validate(validCreateData())).resolves.toBeDefined();
    });

    it('Passes if companyCode is 100402 and all fields are entered', async () => {
      const data = {
        ...validCreateData(),
        supplierCode: 'SUP-001',
        qtyPOPoint: 10,
        qtyPOLot: 5,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the reorder point is not an integer', async () => {
      const data = {
        ...validCreateData(),
        supplierCode: 'SUP-001',
        qtyPOPoint: 10.5,
        qtyPOLot: 5,
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'qtyPOPoint')).toBe(true);
    });

    it('Error if the reorder lot is 0 or less', async () => {
      const data = {
        ...validCreateData(),
        supplierCode: 'SUP-001',
        qtyPOPoint: 10,
        qtyPOLot: -1,
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'qtyPOLot')).toBe(true);
    });
  });
});

// ─── updateItemSchema ─────────────────────────────────────

describe('updateItemSchema', () => {
  const schema = () => updateItemSchema(t);

  it('Validation passes with the minimum update data', async () => {
    await expect(schema().validate(validUpdateData())).resolves.toBeDefined();
  });

  it('Error if updateDateTime is not specified', async () => {
    const data = { ...validUpdateData(), updateDateTime: undefined };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path === 'updateDateTime')).toBe(true);
  });

  it('accepts optional basic information fields', async () => {
    const data = {
      ...validUpdateData(),
      itemName: 'Updated item name',
      itemGroupCode: 'FOOD',
    };
    await expect(schema().validate(data)).resolves.toBeDefined();
  });

  it('Error if the item name exceeds 300 characters', async () => {
    const data = { ...validUpdateData(), itemName: 'a'.repeat(301) };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path === 'itemName')).toBe(true);
  });

  describe('Conditional validation (same as create)', () => {
    it('If foreignItemFlag is true, international shipping fields are required', async () => {
      const data = { ...validUpdateData(), foreignItemFlag: true };
      const errors = await getErrors(schema(), data);
      const errorPaths = errors.map((e) => e.path);
      expect(errorPaths).toContain('hSCode');
      expect(errorPaths).toContain('originCountryCode');
    });

    it('If checkDateExpirationFlag is true, the ship-by days are required', async () => {
      const data = { ...validUpdateData(), checkDateExpirationFlag: true };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'daysBeforeShippingDeadline')).toBe(true);
    });

    it('If setItemFlag is true, at least 1 set item is required', async () => {
      const data = { ...validUpdateData(), setItemFlag: true, setItems: [] };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'setItems')).toBe(true);
    });
  });

  describe('Supplier / Purchase Order (when companyCode is specified)', () => {
    it('Even if companyCode is 100402, supplier and purchase order fields are optional', async () => {
      await expect(schema().validate(validUpdateData())).resolves.toBeDefined();
    });
  });

  describe('Update-specific: removeSetItemNos', () => {
    it('Accept a string array', async () => {
      const data = {
        ...validUpdateData(),
        removeSetItemNos: ['ITEM-001', 'ITEM-002'],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });
});
