import {
  convertCreateFormToDto,
  convertUpdateFormToDto,
} from '../../../src/features/items/form/converters';
import type {
  CreateItemFormType,
  UpdateItemFormType,
} from '../../../src/features/items/form/index';

describe('convertCreateFormToDto', () => {
  const baseForm: CreateItemFormType = {
    itemGroupCode: 'HOBBY',
    itemTypeCode: 'ITEM',
    itemName: 'Test Item',
    itemNo: 'ITEM-001',
    idManageFlag: false,
    caseShippingFlag: true,
    checkDateExpirationFlag: false,
    foreignItemFlag: false,
    setItemFlag: false,
    setItems: [],
  };

  it('Required fields are mapped correctly', () => {
    const dto = convertCreateFormToDto(baseForm);
    expect(dto.itemGroupCode).toBe('HOBBY');
    expect(dto.itemTypeCode).toBe('ITEM');
    expect(dto.itemName).toBe('Test Item');
    expect(dto.itemNo).toBe('ITEM-001');
  });

  it('Boolean flags are converted to strings', () => {
    const dto = convertCreateFormToDto(baseForm);
    expect(dto.idManageFlag).toBe('false');
    expect(dto.caseShippingFlag).toBe('true');
    expect(dto.checkDateExpirationFlag).toBe('false');
    expect(dto.foreignItemFlag).toBe('false');
    expect(dto.setItemFlag).toBe('false');
  });

  it('If optional fields are specified, they are included in the DTO', () => {
    const form: CreateItemFormType = {
      ...baseForm,
      salesPageURL: 'https://example.com/image.jpg',
      unitRetailPrice: 1000,
      unitCostPrice: 500,
      sizeD: 10,
      sizeW: 20,
      sizeH: 30,
      gtinCode: '1234567890',
      supplierCode: 'SUP-001',
      itemMemo: 'Memo',
    };
    const dto = convertCreateFormToDto(form);
    expect(dto.salesPageURL).toBe('https://example.com/image.jpg');
    expect(dto.unitRetailPrice).toBe(1000);
    expect(dto.unitCostPrice).toBe(500);
    expect(dto.sizeD).toBe(10);
    expect(dto.supplierCode).toBe('SUP-001');
    expect(dto.itemMemo).toBe('Memo');
  });

  it('If setItemFlag is true, set items are included in the DTO', () => {
    const form: CreateItemFormType = {
      ...baseForm,
      setItemFlag: true,
      setItems: [{ itemNo: 'SET-001', itemName: 'Set A', quantity: 2, salesPageURL: undefined }],
    };
    const dto = convertCreateFormToDto(form);
    expect(dto.setItems).toEqual([
      { itemNo: 'SET-001', itemName: 'Set A', qtyInSet: 2, salesPageURL: undefined },
    ]);
  });

  it('If setItemFlag is false, set items are not included in the DTO', () => {
    const dto = convertCreateFormToDto(baseForm);
    expect(dto.setItems).toBeUndefined();
  });

  it('Even if setItemFlag is true, if the array is empty, set items are not included in the DTO', () => {
    const form: CreateItemFormType = { ...baseForm, setItemFlag: true, setItems: [] };
    const dto = convertCreateFormToDto(form);
    expect(dto.setItems).toBeUndefined();
  });
});

describe('convertUpdateFormToDto', () => {
  const baseForm: UpdateItemFormType = {
    updateDateTime: '2024-01-01T00:00:00Z',
    foreignItemFlag: false,
    setItemFlag: false,
    checkDateExpirationFlag: false,
    setItems: [],
  };

  it('Required fields are set correctly', () => {
    const dto = convertUpdateFormToDto('ITEM-001', '2024-01-01T00:00:00Z', baseForm);
    expect(dto.itemNo).toBe('ITEM-001');
    expect(dto.updateDateTime).toBe('2024-01-01T00:00:00Z');
    expect(dto.foreignItemFlag).toBe(false);
    expect(dto.setItemFlag).toBe(false);
  });

  it('Only defined optional fields are included in the DTO', () => {
    const form: UpdateItemFormType = {
      ...baseForm,
      itemName: 'Updated item',
      unitRetailPrice: 2000,
    };
    const dto = convertUpdateFormToDto('ITEM-001', '2024-01-01T00:00:00Z', form);
    expect(dto.itemName).toBe('Updated item');
    expect(dto.unitRetailPrice).toBe(2000);
  });

  it('Undefined optional fields are not included in the DTO', () => {
    const dto = convertUpdateFormToDto('ITEM-001', '2024-01-01T00:00:00Z', baseForm);
    expect(dto).not.toHaveProperty('itemName');
    expect(dto).not.toHaveProperty('salesPageURL');
    expect(dto).not.toHaveProperty('unitRetailPrice');
  });

  it('If setItemFlag is true, set items are included in the DTO', () => {
    const form: UpdateItemFormType = {
      ...baseForm,
      setItemFlag: true,
      setItems: [{ itemNo: 'SET-001', itemName: 'Set A', quantity: 3, salesPageURL: undefined }],
    };
    const dto = convertUpdateFormToDto('ITEM-001', '2024-01-01T00:00:00Z', form);
    expect(dto.setItems).toEqual([
      { itemNo: 'SET-001', itemName: 'Set A', qtyInSet: 3, salesPageURL: undefined },
    ]);
  });

  it('If removeSetItemNos is specified, it is included in the DTO', () => {
    const form: UpdateItemFormType = {
      ...baseForm,
      removeSetItemNos: ['OLD-001', 'OLD-002'],
    };
    const dto = convertUpdateFormToDto('ITEM-001', '2024-01-01T00:00:00Z', form);
    expect(dto.removeSetItemNos).toEqual(['OLD-001', 'OLD-002']);
  });

  it('undefined is filtered out of removeSetItemNos', () => {
    const form: UpdateItemFormType = {
      ...baseForm,
      removeSetItemNos: ['OLD-001', undefined, 'OLD-002'] as (string | undefined)[],
    };
    const dto = convertUpdateFormToDto('ITEM-001', '2024-01-01T00:00:00Z', form);
    expect(dto.removeSetItemNos).toEqual(['OLD-001', 'OLD-002']);
  });
});
