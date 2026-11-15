import type { TFunction } from 'i18next';
import {
  createArrivalPlanSchema,
  updateArrivalPlanSchema,
} from '../../../src/features/arrival/form';

const t = ((key: string) => key) as TFunction;


const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const today = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const defaultBooleans = {
  enableMixedSorting: false,
  enableBarcodeAttachment: false,
  enableQuantityInspection: false,
  enableBubbleWrap: false,
  enableDoubleBubbleWrap: false,
  enablePutInBag: false,
  enableFlyerPrinting: false,
  enableAdvancePayment: false,
  enableBtoBReturn: false,
  enableSpecialIncidentalWork: false,
  enableCheckExpirationDate: false,
  enableRegisterItemSize: false,
};

const validItem = () => ({
  itemNo: 'ITEM-001',
  itemName: 'Test Item',
  qtyPOOrigin: 10,
  lotNo: '',
  dateExpiration: '',
  dateShippingDeadline: '',
  ...defaultBooleans,
});

const validCreateData = () => ({
  dateDelivPromise: tomorrow(),
  arrivalTransInvNo: '',
  arrivalTransporterTypeCode: 'YAMATO',
  items: [validItem()],
});

const validUpdateData = () => ({
  dateDelivPromise: tomorrow(),
  arrivalTransInvNo: '',
  arrivalTransporterTypeCode: 'YAMATO',
  item: { ...validItem(), packageId: '' },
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

// ─── createArrivalPlanSchema ──────────────────────────────

describe('createArrivalPlanSchema', () => {
  const schema = () => createArrivalPlanSchema(t);

  describe('Basic Info', () => {
    it('Validation passes with valid data', async () => {
      await expect(schema().validate(validCreateData())).resolves.toBeDefined();
    });

    it('Error if the expected arrival date is empty', async () => {
      const data = { ...validCreateData(), dateDelivPromise: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'dateDelivPromise')).toBe(true);
    });

    it('Error if the expected arrival date is in the past', async () => {
      const data = { ...validCreateData(), dateDelivPromise: yesterday() };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'dateDelivPromise')).toBe(true);
    });

    it('Error if the expected arrival date is today (only the next day or later is valid)', async () => {
      const data = { ...validCreateData(), dateDelivPromise: today() };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'dateDelivPromise')).toBe(true);
    });

    it('Passes if the expected arrival date is the next day or later', async () => {
      const data = { ...validCreateData(), dateDelivPromise: tomorrow() };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the carrier type is empty', async () => {
      const data = { ...validCreateData(), arrivalTransporterTypeCode: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'arrivalTransporterTypeCode')).toBe(true);
    });

    it('Shipping label number is optional', async () => {
      const data = { ...validCreateData(), arrivalTransInvNo: '' };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });

  describe('Item Details', () => {
    it('Error if there are 0 items', async () => {
      const data = { ...validCreateData(), items: [] };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'items')).toBe(true);
    });

    it('Error if the item number is empty', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), itemNo: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('itemNo'))).toBe(true);
    });

    it('Error if the expected arrival quantity is not entered', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), qtyPOOrigin: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyPOOrigin'))).toBe(true);
    });

    it('Error if the expected arrival quantity is 0 or less', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), qtyPOOrigin: -1 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyPOOrigin'))).toBe(true);
    });

    it('Error if the expected arrival quantity is a decimal', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), qtyPOOrigin: 1.5 }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('qtyPOOrigin'))).toBe(true);
    });

    it('Passes if the expected arrival quantity is a positive integer', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), qtyPOOrigin: 100 }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });

  describe('Date validation (expiration date / ship-by date)', () => {
    it('Passes if the expiration date is empty', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), dateExpiration: '' }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the expiration date is in the past', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), dateExpiration: yesterday() }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('dateExpiration'))).toBe(true);
    });

    it('Passes if the expiration date is the next day or later', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), dateExpiration: tomorrow() }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the ship-by date is in the past', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), dateShippingDeadline: yesterday() }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('dateShippingDeadline'))).toBe(true);
    });

    it('Passes if the ship-by date is the next day or later', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), dateShippingDeadline: tomorrow() }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });

  describe('Exclusive control of expiration date registration and expiration date', () => {
    it('Passes if the expiration date is empty when expiration date registration is ON', async () => {
      const data = {
        ...validCreateData(),
        items: [{ ...validItem(), enableCheckExpirationDate: true, dateExpiration: '' }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the expiration date is entered when expiration date registration is ON', async () => {
      const data = {
        ...validCreateData(),
        items: [
          {
            ...validItem(),
            enableCheckExpirationDate: true,
            dateExpiration: tomorrow(),
          },
        ],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('enableCheckExpirationDate'))).toBe(true);
    });

    it('Passes even if the expiration date is entered when expiration date registration is OFF', async () => {
      const data = {
        ...validCreateData(),
        items: [
          {
            ...validItem(),
            enableCheckExpirationDate: false,
            dateExpiration: tomorrow(),
          },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });

  describe('Multiple items', () => {
    it('Passes with multiple valid items', async () => {
      const data = {
        ...validCreateData(),
        items: [
          { ...validItem(), itemNo: 'ITEM-001' },
          { ...validItem(), itemNo: 'ITEM-002', qtyPOOrigin: 5 },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('An error in the 2nd item is detected', async () => {
      const data = {
        ...validCreateData(),
        items: [
          { ...validItem(), itemNo: 'ITEM-001' },
          { ...validItem(), itemNo: '', qtyPOOrigin: 5 },
        ],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('[1]'))).toBe(true);
    });
  });
});

// ─── updateArrivalPlanSchema ──────────────────────────────

describe('updateArrivalPlanSchema', () => {
  const schema = () => updateArrivalPlanSchema(t);

  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validUpdateData())).resolves.toBeDefined();
  });

  it('Error if the expected arrival date is empty', async () => {
    const data = { ...validUpdateData(), dateDelivPromise: '' };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path === 'dateDelivPromise')).toBe(true);
  });

  it('Error if the expected arrival date is in the past', async () => {
    const data = { ...validUpdateData(), dateDelivPromise: yesterday() };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path === 'dateDelivPromise')).toBe(true);
  });

  it('Error if the carrier type is empty', async () => {
    const data = { ...validUpdateData(), arrivalTransporterTypeCode: '' };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path === 'arrivalTransporterTypeCode')).toBe(true);
  });

  it('Error if the item number is empty', async () => {
    const data = {
      ...validUpdateData(),
      item: { ...validItem(), packageId: '', itemNo: '' },
    };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path?.includes('itemNo'))).toBe(true);
  });

  it('Error if the expected arrival quantity is 0 or less', async () => {
    const data = {
      ...validUpdateData(),
      item: { ...validItem(), packageId: '', qtyPOOrigin: 0 },
    };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path?.includes('qtyPOOrigin'))).toBe(true);
  });

  it('Error if the expiration date is entered when expiration date registration is ON (exclusive control)', async () => {
    const data = {
      ...validUpdateData(),
      item: {
        ...validItem(),
        packageId: '',
        enableCheckExpirationDate: true,
        dateExpiration: tomorrow(),
      },
    };
    const errors = await getErrors(schema(), data);
    expect(errors.some((e) => e.path?.includes('enableCheckExpirationDate'))).toBe(true);
  });

  it('In the update schema, item is a single object (not an array)', async () => {
    const data = validUpdateData();
    const result = await schema().validate(data);
    expect(result.item).toBeDefined();
    expect(Array.isArray(result.item)).toBe(false);
  });
});
