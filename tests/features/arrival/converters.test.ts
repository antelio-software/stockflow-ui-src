import { convertCreateArrivalPlanFormToRequest } from '../../../src/features/arrival/dtos/arrival-plan-create-dto';
import {
  convertItemPOPlanDtoToUpdateForm,
  convertUpdateArrivalPlanFormToRequest,
  convertWhTaskNamesToEnableFields,
  getEnableFieldsFromPlan,
} from '../../../src/features/arrival/dtos/arrival-plan-update-dto';
import type { CreateArrivalPlanFormType } from '../../../src/features/arrival/form';
import type { UpdateArrivalPlanFormType } from '../../../src/features/arrival/form';

// ─── convertCreateArrivalPlanFormToRequest ─────────────────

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

describe('convertCreateArrivalPlanFormToRequest', () => {
  const baseForm: CreateArrivalPlanFormType = {
    dateDelivPromise: '2025-04-01',
    arrivalTransInvNo: '12345',
    arrivalTransporterTypeCode: 'YAMATO',
    items: [
      {
        itemNo: 'ITEM-001',
        itemName: 'Test Item',
        qtyPOOrigin: 10,
        lotNo: 'LOT-001',
        dateExpiration: '2025-12-31',
        dateShippingDeadline: '2025-12-01',
        ...defaultBooleans,
        enableMixedSorting: true,
      },
    ],
  };

  it('Basic fields are mapped correctly', () => {
    const result = convertCreateArrivalPlanFormToRequest(baseForm);
    expect(result.dateDelivPromise).toBe('2025-04-01');
    expect(result.arrivalTransInvNo).toBe('12345');
    expect(result.arrivalTransporterTypeCode).toBe('YAMATO');
  });

  it('Item lines are mapped correctly', () => {
    const result = convertCreateArrivalPlanFormToRequest(baseForm);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].itemNo).toBe('ITEM-001');
    expect(result.items[0].qtyPOOrigin).toBe(10);
    expect(result.items[0].lotNo).toBe('LOT-001');
    expect(result.items[0].enableMixedSorting).toBe(true);
    expect(result.items[0].enableBarcodeAttachment).toBe(false);
  });

  it('If the shipping label number is empty, it becomes undefined', () => {
    const form = { ...baseForm, arrivalTransInvNo: '' };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.arrivalTransInvNo).toBeUndefined();
  });

  it('If the lot number is empty, it becomes undefined', () => {
    const form: CreateArrivalPlanFormType = {
      ...baseForm,
      items: [{ ...baseForm.items[0], lotNo: '' }],
    };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.items[0].lotNo).toBeUndefined();
  });

  it('If the expiration date is empty, it becomes undefined', () => {
    const form: CreateArrivalPlanFormType = {
      ...baseForm,
      items: [{ ...baseForm.items[0], dateExpiration: '' }],
    };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.items[0].dateExpiration).toBeUndefined();
  });

  it('If the ship-by date is empty, it is not included in the DTO', () => {
    const form: CreateArrivalPlanFormType = {
      ...baseForm,
      items: [{ ...baseForm.items[0], dateShippingDeadline: '' }],
    };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.items[0]).not.toHaveProperty('dateShippingDeadline');
  });

  it('If the ship-by date is only whitespace characters, it is not included in the DTO', () => {
    const form: CreateArrivalPlanFormType = {
      ...baseForm,
      items: [{ ...baseForm.items[0], dateShippingDeadline: '   ' }],
    };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.items[0]).not.toHaveProperty('dateShippingDeadline');
  });

  it('If the expected arrival quantity is a string, it is converted to 0', () => {
    const form: CreateArrivalPlanFormType = {
      ...baseForm,
      items: [{ ...baseForm.items[0], qtyPOOrigin: '' as unknown as number }],
    };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.items[0].qtyPOOrigin).toBe(0);
  });

  it('Multiple items are mapped correctly', () => {
    const form: CreateArrivalPlanFormType = {
      ...baseForm,
      items: [
        { ...baseForm.items[0], itemNo: 'ITEM-001' },
        {
          itemNo: 'ITEM-002',
          itemName: 'Item 2',
          qtyPOOrigin: 5,
          ...defaultBooleans,
        },
      ],
    };
    const result = convertCreateArrivalPlanFormToRequest(form);
    expect(result.items).toHaveLength(2);
    expect(result.items[1].itemNo).toBe('ITEM-002');
    expect(result.items[1].qtyPOOrigin).toBe(5);
  });
});

// ─── convertWhTaskNamesToEnableFields ─────────────────────

describe('convertWhTaskNamesToEnableFields', () => {
  it('For an empty array, return false for all', () => {
    const result = convertWhTaskNamesToEnableFields([]);
    expect(result.enableMixedSorting).toBe(false);
    expect(result.enableBarcodeAttachment).toBe(false);
    expect(result.enableCheckExpirationDate).toBe(false);
  });

  it('If a matching task name exists, it is converted to true', () => {
    const result = convertWhTaskNamesToEnableFields(['Mixed-load Sorting', 'Barcode Labeling']);
    expect(result.enableMixedSorting).toBe(true);
    expect(result.enableBarcodeAttachment).toBe(true);
    expect(result.enableQuantityInspection).toBe(false);
  });

  it('Unknown task names are ignored', () => {
    const result = convertWhTaskNamesToEnableFields(['Unknown task']);
    expect(result.enableMixedSorting).toBe(false);
  });

  it('Leading and trailing whitespace is trimmed', () => {
    const result = convertWhTaskNamesToEnableFields(['  Mixed-load Sorting  ']);
    expect(result.enableMixedSorting).toBe(true);
  });

  it('Alias names are also mapped correctly', () => {
    const result = convertWhTaskNamesToEnableFields(['Bubble wrap (packing with air-cushion material)']);
    expect(result.enableBubbleWrap).toBe(true);
  });

  it('Expiration date registration is mapped', () => {
    const result = convertWhTaskNamesToEnableFields(['Expiration Date Registration']);
    expect(result.enableCheckExpirationDate).toBe(true);
  });
});

// ─── getEnableFieldsFromPlan ──────────────────────────────

describe('getEnableFieldsFromPlan', () => {
  it('If a direct flag exists, it is used as is', () => {
    const plan = {
      enableMixedSorting: true,
      enableBarcodeAttachment: false,
    } as Parameters<typeof getEnableFieldsFromPlan>[0];

    const result = getEnableFieldsFromPlan(plan);
    expect(result.enableMixedSorting).toBe(true);
    expect(result.enableBarcodeAttachment).toBe(false);
  });

  it('If there is no direct flag, it is converted from whTaskName', () => {
    const plan = {
      whTaskName: ['Mixed-load Sorting', 'Barcode Labeling'],
    } as Parameters<typeof getEnableFieldsFromPlan>[0];

    const result = getEnableFieldsFromPlan(plan);
    expect(result.enableMixedSorting).toBe(true);
    expect(result.enableBarcodeAttachment).toBe(true);
    expect(result.enableQuantityInspection).toBe(false);
  });

  it('If whTaskName is undefined, return false for all', () => {
    const plan = {} as Parameters<typeof getEnableFieldsFromPlan>[0];
    const result = getEnableFieldsFromPlan(plan);
    expect(result.enableMixedSorting).toBe(false);
  });
});

// ─── convertItemPOPlanDtoToUpdateForm ─────────────────────

describe('convertItemPOPlanDtoToUpdateForm', () => {
  it('Basic fields are mapped correctly', () => {
    const plan = {
      dateDelivPromise: '2025-04-01',
      arrivalTransInvNo: 'INV-001',
      itemNo: 'ITEM-001',
      itemName: 'Test Item',
      qtyPOOrigin: 10,
      lotNo: 'LOT-001',
      packingID: 'PKG-001',
      dateExpiration: '2025-12-31',
      dateShippingDeadline: '2025-12-01',
      enableMixedSorting: true,
      enableBarcodeAttachment: false,
    } as Parameters<typeof convertItemPOPlanDtoToUpdateForm>[0];

    const result = convertItemPOPlanDtoToUpdateForm(plan, 'YAMATO');
    expect(result.dateDelivPromise).toBe('2025-04-01');
    expect(result.arrivalTransporterTypeCode).toBe('YAMATO');
    expect(result.item.itemNo).toBe('ITEM-001');
    expect(result.item.qtyPOOrigin).toBe(10);
    expect(result.item.packageId).toBe('PKG-001');
  });

  it('Undefined fields fall back to an empty string', () => {
    const plan = {} as Parameters<typeof convertItemPOPlanDtoToUpdateForm>[0];
    const result = convertItemPOPlanDtoToUpdateForm(plan, '');
    expect(result.dateDelivPromise).toBe('');
    expect(result.item.itemNo).toBe('');
    expect(result.item.itemName).toBe('');
    expect(result.item.qtyPOOrigin).toBe(0);
  });

  it('If packingID is not set, packageId becomes an empty string', () => {
    const plan = {} as Parameters<typeof convertItemPOPlanDtoToUpdateForm>[0];

    const result = convertItemPOPlanDtoToUpdateForm(plan, '');
    expect(result.item.packageId).toBe('');
  });
});

// ─── convertUpdateArrivalPlanFormToRequest ─────────────────

describe('convertUpdateArrivalPlanFormToRequest', () => {
  const baseForm: UpdateArrivalPlanFormType = {
    dateDelivPromise: '2025-04-01',
    arrivalTransInvNo: 'INV-001',
    arrivalTransporterTypeCode: 'YAMATO',
    item: {
      itemNo: 'ITEM-001',
      itemName: 'Test Item',
      qtyPOOrigin: 10,
      lotNo: 'LOT-001',
      packageId: 'PKG-001',
      dateExpiration: '2025-12-31',
      dateShippingDeadline: '2025-12-01',
      enableMixedSorting: true,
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
    },
  };

  it('Basic fields are mapped correctly', () => {
    const result = convertUpdateArrivalPlanFormToRequest(baseForm, '2025-01-01T00:00:00Z');
    expect(result.itemNo).toBe('ITEM-001');
    expect(result.dateDelivPromise).toBe('2025-04-01');
    expect(result.arrivalTransporterTypeCode).toBe('YAMATO');
    expect(result.qtyPOOrigin).toBe(10);
    expect(result.updateDateTime).toBe('2025-01-01T00:00:00Z');
  });

  it('If the shipping label number is empty, it becomes undefined', () => {
    const form = { ...baseForm, arrivalTransInvNo: '' };
    const result = convertUpdateArrivalPlanFormToRequest(form);
    expect(result.arrivalTransInvNo).toBeUndefined();
  });

  it('If the lot number is empty, it becomes undefined', () => {
    const form: UpdateArrivalPlanFormType = {
      ...baseForm,
      item: { ...baseForm.item, lotNo: '' },
    };
    const result = convertUpdateArrivalPlanFormToRequest(form);
    expect(result.lotNo).toBeUndefined();
  });

  it('If the ship-by date is empty, it is not included in the DTO', () => {
    const form: UpdateArrivalPlanFormType = {
      ...baseForm,
      item: { ...baseForm.item, dateShippingDeadline: '' },
    };
    const result = convertUpdateArrivalPlanFormToRequest(form);
    expect(result).not.toHaveProperty('dateShippingDeadline');
  });

  it('If the ship-by date is only whitespace, it is not included in the DTO', () => {
    const form: UpdateArrivalPlanFormType = {
      ...baseForm,
      item: { ...baseForm.item, dateShippingDeadline: '   ' },
    };
    const result = convertUpdateArrivalPlanFormToRequest(form);
    expect(result).not.toHaveProperty('dateShippingDeadline');
  });

  it('The enable flag is mapped correctly', () => {
    const result = convertUpdateArrivalPlanFormToRequest(baseForm);
    expect(result.enableMixedSorting).toBe(true);
    expect(result.enableBarcodeAttachment).toBe(false);
  });

  it('If the expected arrival quantity is a string, it is converted to 0', () => {
    const form: UpdateArrivalPlanFormType = {
      ...baseForm,
      item: { ...baseForm.item, qtyPOOrigin: '' as unknown as number },
    };
    const result = convertUpdateArrivalPlanFormToRequest(form);
    expect(result.qtyPOOrigin).toBe(0);
  });
});
