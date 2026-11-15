import type { TFunction } from 'i18next';
import { orderTriggerEditSchema } from '../../../../src/features/settings/orderTriggers/form';

const t = ((key: string) => key) as TFunction;

const schema = () => orderTriggerEditSchema(t);

const validCondition = () => ({
  subjectNameSys: 'buyerName',
  compareValue: 'Test',
  conditionNameSys: 'contains',
});

const validAction = () => ({
  actionNameSys: 'shippingHold',
  updateValue: 'true',
});

const validData = () => ({
  enabled: true,
  custShopCode: 'SHOP-001',
  triggerName: 'Test trigger',
  triggerComparisonConcatTypeCode: 'AND',
  enableEffectivePeriod: false,
  enableStartDate: null,
  enableEndDate: null,
  triggerConditions: [validCondition()],
  triggerActions: [validAction()],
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

describe('orderTriggerEditSchema', () => {
  it('Validation passes with valid data', async () => {
    await expect(schema().validate(validData())).resolves.toBeDefined();
  });

  describe('Basic Info', () => {
    it('Error if the Shop Code is empty', async () => {
      const data = { ...validData(), custShopCode: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'custShopCode')).toBe(true);
    });

    it('Error if the trigger name is empty', async () => {
      const data = { ...validData(), triggerName: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'triggerName')).toBe(true);
    });

    it('Passes if the trigger name is within 60 characters', async () => {
      const data = { ...validData(), triggerName: 'a'.repeat(60) };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if the trigger name exceeds 60 characters', async () => {
      const data = { ...validData(), triggerName: 'a'.repeat(61) };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'triggerName')).toBe(true);
    });

    it('Error if the condition join type code is empty', async () => {
      const data = { ...validData(), triggerComparisonConcatTypeCode: '' };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'triggerComparisonConcatTypeCode')).toBe(true);
    });
  });

  describe('Effective period', () => {
    it('Passes even if start and end dates are null when the effective period is OFF', async () => {
      const data = {
        ...validData(),
        enableEffectivePeriod: false,
        enableStartDate: null,
        enableEndDate: null,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes if start and end dates are set when the effective period is ON', async () => {
      const data = {
        ...validData(),
        enableEffectivePeriod: true,
        enableStartDate: '2025-04-01',
        enableEndDate: '2025-12-31',
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes with only a start date when the effective period is ON (nullable optional)', async () => {
      const data = {
        ...validData(),
        enableEffectivePeriod: true,
        enableStartDate: '2025-04-01',
        enableEndDate: null,
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });

  describe('Trigger conditions (triggerConditions)', () => {
    it('Error if there are 0 conditions', async () => {
      const data = { ...validData(), triggerConditions: [] };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'triggerConditions')).toBe(true);
    });

    it('Error if subjectNameSys is empty', async () => {
      const data = {
        ...validData(),
        triggerConditions: [{ ...validCondition(), subjectNameSys: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('subjectNameSys'))).toBe(true);
    });

    it('Error if conditionNameSys is empty', async () => {
      const data = {
        ...validData(),
        triggerConditions: [{ ...validCondition(), conditionNameSys: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('conditionNameSys'))).toBe(true);
    });

    it('Error if compareValue is empty (normal condition)', async () => {
      const data = {
        ...validData(),
        triggerConditions: [{ ...validCondition(), compareValue: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('compareValue'))).toBe(true);
    });

    it('compareValue is not needed when conditionNameSys is isNull', async () => {
      const data = {
        ...validData(),
        triggerConditions: [
          { subjectNameSys: 'buyerName', compareValue: '', conditionNameSys: 'isNull' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('compareValue is not needed when conditionNameSys is isNotNull', async () => {
      const data = {
        ...validData(),
        triggerConditions: [
          { subjectNameSys: 'buyerName', compareValue: '', conditionNameSys: 'isNotNull' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('compareValue is not needed when conditionNameSys is isEmpty', async () => {
      const data = {
        ...validData(),
        triggerConditions: [
          { subjectNameSys: 'buyerName', compareValue: '', conditionNameSys: 'isEmpty' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('compareValue is not needed when conditionNameSys is isNotEmpty', async () => {
      const data = {
        ...validData(),
        triggerConditions: [
          { subjectNameSys: 'buyerName', compareValue: '', conditionNameSys: 'isNotEmpty' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('compareValue is not needed when subjectNameSys is addressError', async () => {
      const data = {
        ...validData(),
        triggerConditions: [
          { subjectNameSys: 'addressError', compareValue: '', conditionNameSys: 'contains' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes with multiple conditions', async () => {
      const data = {
        ...validData(),
        triggerConditions: [
          validCondition(),
          { subjectNameSys: 'itemNo', compareValue: 'ITEM-001', conditionNameSys: 'equalTo' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });

  describe('Trigger actions (triggerActions)', () => {
    it('Error if there are 0 actions', async () => {
      const data = { ...validData(), triggerActions: [] };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path === 'triggerActions')).toBe(true);
    });

    it('Error if actionNameSys is empty', async () => {
      const data = {
        ...validData(),
        triggerActions: [{ ...validAction(), actionNameSys: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('actionNameSys'))).toBe(true);
    });

    it('updateValue is optional (passes even if empty)', async () => {
      const data = {
        ...validData(),
        triggerActions: [{ actionNameSys: 'shippingHold', updateValue: '' }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Error if updateValue is empty for a non-AddLine, non-excluded action', async () => {
      const data = {
        ...validData(),
        triggerActions: [{ actionNameSys: 'changeDeliveryMethod', updateValue: '' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('updateValue'))).toBe(true);
    });

    it('For actions that do not need UpdateValue, passes even if updateValue is empty', async () => {
      const data = {
        ...validData(),
        triggerActions: [{ actionNameSys: 'ChangeWaitForConfirm', updateValue: '' }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('error when AddLine has no valid line items', async () => {
      const data = {
        ...validData(),
        triggerActions: [{ actionNameSys: 'AddLine', updateValue: ':Item A:Remarks:0:100' }],
      };
      const errors = await getErrors(schema(), data);
      expect(errors.some((e) => e.path?.includes('updateValue'))).toBe(true);
    });

    it('Passes in AddLine if there is at least one valid detail line', async () => {
      const data = {
        ...validData(),
        triggerActions: [{ actionNameSys: 'AddLine', updateValue: 'ITEM-001:Item A:Remarks:2:100' }],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });

    it('Passes with multiple actions', async () => {
      const data = {
        ...validData(),
        triggerActions: [
          validAction(),
          { actionNameSys: 'changeDeliveryMethod', updateValue: 'YAMATO' },
        ],
      };
      await expect(schema().validate(data)).resolves.toBeDefined();
    });
  });
});
