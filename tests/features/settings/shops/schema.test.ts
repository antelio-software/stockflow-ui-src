import type { TFunction } from 'i18next';
import {
  SHOP_ADDRESS_MAX_LENGTH,
  SHOP_NAME_MAX_LENGTH,
  SHOP_NAME_S_MAX_LENGTH,
  createShopSchema,
  updateShopSchema,
} from '../../../../src/features/settings/shops/form';
import {
  DELIV_SLIP_ISSUE_METHOD_CODE,
  SHIPPER_SETTING_TYPE_CODE,
} from '../../../../src/shared/constants/const';

const t = ((key: string) => key) as TFunction;
const delivSlipIssueMethodCodes = Object.values(DELIV_SLIP_ISSUE_METHOD_CODE);

const createSchema = () => createShopSchema(t, delivSlipIssueMethodCodes);
const updateSchema = () => updateShopSchema(t, delivSlipIssueMethodCodes);

const validCreateData = () => ({
  ecSiteCode: '1000',
  ecSiteManagePageURL: '',
  custShopName: 'Test shop',
  phonetic: 'Test Shop',
  custShopNameS: 'Test',
  reflectAddressFromBasicInfo: false,
  zipCode: '1234567',
  prefName: 'Tokyo',
  address1: 'Chiyoda-ku',
  address2: '1-1-1',
  address3: '',
  phone: '03-1234-5678',
  eMail: 'shop@example.com',
  shipperSettingTypeCode: SHIPPER_SETTING_TYPE_CODE.STORE_ONLY,
  autoOrderBundleFlag: false,
  giftFlagHideMoneyFlag: false,
  optimalTransporterExchangeFlag: true,
  delivSlipIssueMethodCode: DELIV_SLIP_ISSUE_METHOD_CODE.ELECTRONIC,
  custShopStoreName: '',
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

describe('createShopSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(createSchema().validate(validCreateData())).resolves.toBeDefined();
  });

  it('Postal Code passes even in hyphenated format', async () => {
    const data = { ...validCreateData(), zipCode: '123-4567' };
    await expect(createSchema().validate(data)).resolves.toBeDefined();
  });

  it('Passes if email is an empty string (converted to null)', async () => {
    const data = { ...validCreateData(), eMail: '' };
    const result = await createSchema().validate(data);
    expect(result).toMatchObject({ eMail: null });
  });

  describe('Required fields', () => {
    it('Error if ecSiteCode is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), ecSiteCode: '' });
      expect(errors.some((e) => e.path === 'ecSiteCode')).toBe(true);
    });

    it('Error if custShopName is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), custShopName: '' });
      expect(errors.some((e) => e.path === 'custShopName')).toBe(true);
    });

    it('Error if custShopNameS is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), custShopNameS: '' });
      expect(errors.some((e) => e.path === 'custShopNameS')).toBe(true);
    });

    it('Error if zipCode is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), zipCode: '' });
      expect(errors.some((e) => e.path === 'zipCode')).toBe(true);
    });

    it('Error if prefName is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), prefName: '' });
      expect(errors.some((e) => e.path === 'prefName')).toBe(true);
    });

    it('Error if address2 is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), address2: '' });
      expect(errors.some((e) => e.path === 'address2')).toBe(true);
    });

    it('Error if phone is empty', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), phone: '' });
      expect(errors.some((e) => e.path === 'phone')).toBe(true);
    });
  });

  describe('Character count / format', () => {
    it(`custShopName is ${SHOP_NAME_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        custShopName: 'a'.repeat(SHOP_NAME_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'custShopName')).toBe(true);
    });

    it(`custShopNameS is ${SHOP_NAME_S_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        custShopNameS: 'a'.repeat(SHOP_NAME_S_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'custShopNameS')).toBe(true);
    });

    it(`address1 is ${SHOP_ADDRESS_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        address1: 'a'.repeat(SHOP_ADDRESS_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'address1')).toBe(true);
    });

    it(`address2 is ${SHOP_ADDRESS_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        address2: 'a'.repeat(SHOP_ADDRESS_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'address2')).toBe(true);
    });

    it(`address3 is ${SHOP_ADDRESS_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        address3: 'a'.repeat(SHOP_ADDRESS_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'address3')).toBe(true);
    });

    it(`phonetic is ${SHOP_NAME_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        phonetic: 'a'.repeat(SHOP_NAME_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'phonetic')).toBe(true);
    });

    it(`custShopStoreName is ${SHOP_NAME_MAX_LENGTH} characters over: error`, async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        custShopStoreName: 'a'.repeat(SHOP_NAME_MAX_LENGTH + 1),
      });
      expect(errors.some((e) => e.path === 'custShopStoreName')).toBe(true);
    });

    it('Error if phone contains letters', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), phone: '03-ABCD' });
      expect(errors.some((e) => e.path === 'phone')).toBe(true);
    });

    it('Validation passes even if phonetic is empty (optional field)', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), phonetic: '' }),
      ).resolves.toBeDefined();
    });

    it('Validation passes even if phonetic is unspecified', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), phonetic: undefined }),
      ).resolves.toBeDefined();
    });

    it('Passes if phonetic contains hyphens and apostrophes', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), phonetic: "Test's Shop-Front" }),
      ).resolves.toBeDefined();
    });

    it('Passes if phonetic contains digits and spaces', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), phonetic: 'Test 123' }),
      ).resolves.toBeDefined();
    });

    it('Error if phonetic contains symbols', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), phonetic: 'abc!@#' });
      expect(errors.some((e) => e.path === 'phonetic')).toBe(true);
    });

    it('Error if phonetic is only whitespace', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), phonetic: '   ' });
      expect(errors.some((e) => e.path === 'phonetic')).toBe(true);
    });

    it('Validation passes even if address3 is empty (optional field)', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), address3: '' }),
      ).resolves.toBeDefined();
    });

    it('Validation passes even if address3 is unspecified', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), address3: undefined }),
      ).resolves.toBeDefined();
    });

    it('Validation passes even if custShopStoreName is empty (optional field)', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), custShopStoreName: '' }),
      ).resolves.toBeDefined();
    });

    it('Validation passes even if custShopStoreName is unspecified', async () => {
      await expect(
        createSchema().validate({ ...validCreateData(), custShopStoreName: undefined }),
      ).resolves.toBeDefined();
    });

    it('Error if eMail has an invalid format', async () => {
      const errors = await getErrors(createSchema(), { ...validCreateData(), eMail: 'invalid' });
      expect(errors.some((e) => e.path === 'eMail')).toBe(true);
    });
  });

  describe('Code value', () => {
    it('Error if shipperSettingTypeCode is an invalid value', async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        shipperSettingTypeCode: '999',
      });
      expect(errors.some((e) => e.path === 'shipperSettingTypeCode')).toBe(true);
    });

    it('Error if delivSlipIssueMethodCode is an invalid value', async () => {
      const errors = await getErrors(createSchema(), {
        ...validCreateData(),
        delivSlipIssueMethodCode: '99',
      });
      expect(errors.some((e) => e.path === 'delivSlipIssueMethodCode')).toBe(true);
    });
  });
});

describe('updateShopSchema', () => {
  const existingEcSiteCode = '1020';

  const validUpdateData = () => ({
    ...validCreateData(),
    ecSiteCode: existingEcSiteCode,
    updateDateTime: '2026-01-01T00:00:00Z',
  });

  it('Validation passes with valid data', async () => {
    await expect(updateSchema().validate(validUpdateData())).resolves.toBeDefined();
  });

  describe('Edit shop: Platform (ecSiteCode)', () => {
    it('Not changeable, so it passes on the assumption that the existing ecSiteCode is sent as is', async () => {
      await expect(updateSchema().validate(validUpdateData())).resolves.toBeDefined();
    });

    it('Error if ecSiteCode is empty', async () => {
      const errors = await getErrors(updateSchema(), { ...validUpdateData(), ecSiteCode: '' });
      expect(errors.some((e) => e.path === 'ecSiteCode')).toBe(true);
    });
  });

  it('Error if updateDateTime is empty', async () => {
    const errors = await getErrors(updateSchema(), { ...validUpdateData(), updateDateTime: '' });
    expect(errors.some((e) => e.path === 'updateDateTime')).toBe(true);
  });
});
