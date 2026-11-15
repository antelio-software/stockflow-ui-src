import type { InternalOrderTriggerDetailDto } from '../../../../src/features/settings/orderTriggers/dto';
import type { OrderTriggerEditFormType } from '../../../../src/features/settings/orderTriggers/form';
import {
  toDuplicateOrderTriggerRequestDto,
  toOrderTriggerFormValues,
  toOrderTriggerRequestDto,
} from '../../../../src/features/settings/orderTriggers/orderTriggerMapper';

// ─── toOrderTriggerRequestDto ─────────────────────────────

describe('toOrderTriggerRequestDto', () => {
  const baseForm: OrderTriggerEditFormType = {
    enabled: true,
    custShopCode: 'SHOP-001',
    triggerName: 'Test trigger',
    triggerComparisonConcatTypeCode: 'AND',
    enableEffectivePeriod: false,
    enableStartDate: null,
    enableEndDate: null,
    triggerConditions: [
      { subjectNameSys: 'buyerName', compareValue: 'Test', conditionNameSys: 'contains' },
    ],
    triggerActions: [{ actionNameSys: 'shippingHold', updateValue: 'true' }],
  };

  it('Basic fields are mapped correctly', () => {
    const dto = toOrderTriggerRequestDto(baseForm);
    expect(dto.enabled).toBe(true);
    expect(dto.custShopCode).toBe('SHOP-001');
    expect(dto.triggerName).toBe('Test trigger');
    expect(dto.triggerComparisonConcatTypeCode).toBe('AND');
  });

  it('When the effective period is OFF, enableStartDate/enableEndDate become null', () => {
    const form: OrderTriggerEditFormType = {
      ...baseForm,
      enableEffectivePeriod: false,
      enableStartDate: '2025-04-01',
      enableEndDate: '2025-12-31',
    };
    const dto = toOrderTriggerRequestDto(form);
    expect(dto.enableStartDate).toBeNull();
    expect(dto.enableEndDate).toBeNull();
  });

  it('When the effective period is ON, enableStartDate/enableEndDate are set', () => {
    const form: OrderTriggerEditFormType = {
      ...baseForm,
      enableEffectivePeriod: true,
      enableStartDate: '2025-04-01',
      enableEndDate: '2025-12-31',
    };
    const dto = toOrderTriggerRequestDto(form);
    expect(dto.enableStartDate).toBe('2025-04-01');
    expect(dto.enableEndDate).toBe('2025-12-31');
  });

  it('Conditions are mapped correctly', () => {
    const dto = toOrderTriggerRequestDto(baseForm);
    expect(dto.triggerConditions).toHaveLength(1);
    expect(dto.triggerConditions[0].subjectNameSys).toBe('buyerName');
    expect(dto.triggerConditions[0].compareValue).toBe('Test');
    expect(dto.triggerConditions[0].conditionNameSys).toBe('contains');
  });

  it('Actions are mapped correctly', () => {
    const dto = toOrderTriggerRequestDto(baseForm);
    expect(dto.triggerActions).toHaveLength(1);
    expect(dto.triggerActions[0].actionNameSys).toBe('shippingHold');
    expect(dto.triggerActions[0].updateValue).toBe('true');
  });

  it('when actionNameSys is AddLine, rows with no itemNo or quantity 0 are excluded', () => {
    const form: OrderTriggerEditFormType = {
      ...baseForm,
      triggerActions: [
        {
          actionNameSys: 'AddLine',
          updateValue:
            'ITEM-001:Item A:Memo:2:100,:Item B:Memo:1:100,ITEM-003:Item C:Memo:0:100,ITEM-004:Item D:Memo::100',
        },
      ],
    };

    const dto = toOrderTriggerRequestDto(form);
    expect(dto.triggerActions[0].updateValue).toBe('ITEM-001:Item A:Memo:2:100');
  });

  it('For actions other than adding detail lines, send updateValue as is', () => {
    const form: OrderTriggerEditFormType = {
      ...baseForm,
      triggerActions: [
        {
          actionNameSys: 'unknownAction',
          updateValue: 'ITEM-001:Item A:Memo:2:100,:Item B:Memo:1:100,ITEM-003:Item C:Memo:0:100',
        },
      ],
    };

    const dto = toOrderTriggerRequestDto(form);
    expect(dto.triggerActions[0].updateValue).toBe(
      'ITEM-001:Item A:Memo:2:100,:Item B:Memo:1:100,ITEM-003:Item C:Memo:0:100',
    );
  });
});

// ─── toOrderTriggerFormValues ─────────────────────────────

describe('toOrderTriggerFormValues', () => {
  const baseDetail: InternalOrderTriggerDetailDto = {
    enabled: true,
    ecOrderTriggerId: 1,
    ecSiteCode: 'EC-001',
    ecSiteName: 'Test site',
    custShopCode: 'SHOP-001',
    custShopName: 'Test Shop',
    triggerName: 'Test trigger',
    triggerComparisonConcatTypeCode: 'OR',
    enableStartDate: '2025-04-01',
    enableEndDate: '2025-12-31',
    triggerConditions: [
      { subjectNameSys: 'buyerName', compareValue: 'Test', conditionNameSys: 'contains' },
    ],
    triggerActions: [{ actionNameSys: 'shippingHold', updateValue: 'true' }],
  };

  it('Basic fields are mapped correctly', () => {
    const form = toOrderTriggerFormValues(baseDetail);
    expect(form.enabled).toBe(true);
    expect(form.custShopCode).toBe('SHOP-001');
    expect(form.triggerName).toBe('Test trigger');
    expect(form.triggerComparisonConcatTypeCode).toBe('OR');
  });

  it('If enableStartDate or enableEndDate exists, enableEffectivePeriod becomes true', () => {
    const form = toOrderTriggerFormValues(baseDetail);
    expect(form.enableEffectivePeriod).toBe(true);
    expect(form.enableStartDate).toBe('2025-04-01');
    expect(form.enableEndDate).toBe('2025-12-31');
  });

  it('If enableStartDate/enableEndDate are both null, enableEffectivePeriod becomes false', () => {
    const detail = { ...baseDetail, enableStartDate: null, enableEndDate: null };
    const form = toOrderTriggerFormValues(detail);
    expect(form.enableEffectivePeriod).toBe(false);
  });

  it('Fall back to an empty string if triggerComparisonConcatTypeCode is undefined', () => {
    const detail = { ...baseDetail, triggerComparisonConcatTypeCode: undefined };
    const form = toOrderTriggerFormValues(detail);
    expect(form.triggerComparisonConcatTypeCode).toBe('');
  });

  it('Fall back to an empty array if triggerConditions is undefined', () => {
    const detail = { ...baseDetail, triggerConditions: undefined };
    const form = toOrderTriggerFormValues(detail);
    expect(form.triggerConditions).toEqual([]);
  });

  it('Fall back to an empty array if triggerActions is undefined', () => {
    const detail = { ...baseDetail, triggerActions: undefined };
    const form = toOrderTriggerFormValues(detail);
    expect(form.triggerActions).toEqual([]);
  });
});

// ─── toDuplicateOrderTriggerRequestDto ────────────────────

describe('toDuplicateOrderTriggerRequestDto', () => {
  const baseDetail: InternalOrderTriggerDetailDto = {
    enabled: true,
    ecOrderTriggerId: 1,
    ecSiteCode: 'EC-001',
    ecSiteName: 'Test site',
    custShopCode: 'SHOP-001',
    custShopName: 'Test Shop',
    triggerName: 'Test trigger',
    triggerComparisonConcatTypeCode: 'AND',
    enableStartDate: '2025-04-01',
    enableEndDate: null,
    triggerConditions: [
      { subjectNameSys: 'buyerName', compareValue: 'Test', conditionNameSys: 'contains' },
    ],
    triggerActions: [{ actionNameSys: 'shippingHold', updateValue: 'true' }],
  };

  it('"(copy)" is appended to the trigger name', () => {
    const dto = toDuplicateOrderTriggerRequestDto(baseDetail);
    expect(dto.triggerName).toBe('Test trigger (copy)');
  });

  it('Basic fields are copied from the source data', () => {
    const dto = toDuplicateOrderTriggerRequestDto(baseDetail);
    expect(dto.enabled).toBe(true);
    expect(dto.custShopCode).toBe('SHOP-001');
    expect(dto.triggerComparisonConcatTypeCode).toBe('AND');
  });

  it('Conditions and actions are copied', () => {
    const dto = toDuplicateOrderTriggerRequestDto(baseDetail);
    expect(dto.triggerConditions).toHaveLength(1);
    expect(dto.triggerActions).toHaveLength(1);
  });

  it('If enableStartDate/enableEndDate are null, they are copied as null', () => {
    const dto = toDuplicateOrderTriggerRequestDto(baseDetail);
    expect(dto.enableStartDate).toBe('2025-04-01');
    expect(dto.enableEndDate).toBeNull();
  });
});
