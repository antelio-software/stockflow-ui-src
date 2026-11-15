import {
  convertCreateOrderFormToDto,
  convertCreateOrderFormToReceiptDto,
} from '../../../src/features/orders/dtos/ec-order-dto';
import {
  convertOrderDetailToForm,
  convertUpdateOrderFormToDto,
} from '../../../src/features/orders/dtos/ec-order-update-dto';
import type { InternalGetECOrderDetailResponseDto } from '../../../src/features/orders/dtos/ec-order-update-dto';
import type { CreateOrderFormType } from '../../../src/features/orders/form/order-create-form';
import type { UpdateOrderFormType } from '../../../src/features/orders/form/order-update-form';

// ─── convertCreateOrderFormToDto ──────────────────────────

describe('convertCreateOrderFormToDto', () => {
  const baseForm: CreateOrderFormType = {
    dateOrder: '2025-04-01',
    orderNo: 'ORD-001',
    custShopCode: 'SHOP-001',
    ecOrderItems: [{ ecItemNo: 'ITEM-001', itemName: 'Test', qtyOrder: 2, unitPrice: 1000 }],
    paymentMethodCode: 'CREDIT',
    isIssueReceipt: false,
    toOverseas: false,
    shippingName: 'Taro Test',
    shippingZipCode: '123-4567',
    shippingPrefName: 'Tokyo',
    shippingAddress1: 'Shibuya-ku 1-1-1',
    shippingPhone: '090-1234-5678',
    orderName: 'Orderer Taro',
    orderZipCode: '765-4321',
    orderPrefName: 'Osaka',
    orderAddress1: 'Osaka-shi 1-1-1',
    orderPhone: '080-1234-5678',
    transporterCode: '1001',
    delivSlipIssueMethodCode: 'method1',
  };

  it('Required fields are mapped correctly', () => {
    const dto = convertCreateOrderFormToDto(baseForm);
    expect(dto.orderNo).toBe('ORD-001');
    expect(dto.custShopCode).toBe('SHOP-001');
    expect(dto.paymentMethodCode).toBe('CREDIT');
    expect(dto.isIssueReceipt).toBe(false);
    expect(dto.toOverseas).toBe(false);
    expect(dto.shippingName).toBe('Taro Test');
    expect(dto.transporterCode).toBe('1001');
  });

  it('If the item unitPrice is a number, it is included in the DTO', () => {
    const dto = convertCreateOrderFormToDto(baseForm);
    expect(dto.ecOrderItems[0].unitPrice).toBe(1000);
  });

  it('If the item unitPrice is an empty string, it is not included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      ecOrderItems: [{ ecItemNo: 'ITEM-001', qtyOrder: 1, unitPrice: '' }],
    };
    const dto = convertCreateOrderFormToDto(form);
    expect(dto.ecOrderItems[0]).not.toHaveProperty('unitPrice');
  });

  it('If an amount field is a number, it is included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      amtPointUsing: 100,
      amtDiscount: 200,
      amtShippingCharge: 500,
      amtCodCharge: 300,
    };
    const dto = convertCreateOrderFormToDto(form);
    expect(dto.amtPointUsing).toBe(100);
    expect(dto.amtDiscount).toBe(200);
    expect(dto.amtShippingCharge).toBe(500);
    expect(dto.amtCodCharge).toBe(300);
  });

  it('If an amount field is an empty string, it is not included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      amtPointUsing: '',
      amtDiscount: '',
    };
    const dto = convertCreateOrderFormToDto(form);
    expect(dto).not.toHaveProperty('amtPointUsing');
    expect(dto).not.toHaveProperty('amtDiscount');
  });

  it('For international orders, shippingCountryCode is included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      toOverseas: true,
      shippingCountryCode: 'US',
    };
    const dto = convertCreateOrderFormToDto(form);
    expect(dto.shippingCountryCode).toBe('US');
  });

  it('For domestic orders, shippingCountryCode is not included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      toOverseas: false,
      shippingCountryCode: 'JP',
    };
    const dto = convertCreateOrderFormToDto(form);
    expect(dto).not.toHaveProperty('shippingCountryCode');
  });

  it('If an optional string field is empty, it is not included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      shippingNamePhonetic: '',
      orderMemo: '',
      shippingTagDescription: '',
    };
    const dto = convertCreateOrderFormToDto(form);
    expect(dto).not.toHaveProperty('shippingNamePhonetic');
    expect(dto).not.toHaveProperty('orderMemo');
    expect(dto).not.toHaveProperty('shippingTagDescription');
  });
});

// ─── convertCreateOrderFormToReceiptDto ───────────────────

describe('convertCreateOrderFormToReceiptDto', () => {
  const baseForm: CreateOrderFormType = {
    orderNo: 'ORD-001',
    custShopCode: 'SHOP-001',
    ecOrderItems: [{ ecItemNo: 'ITEM-001', qtyOrder: 1 }],
    paymentMethodCode: 'CREDIT',
    isIssueReceipt: true,
    toOverseas: false,
    shippingName: 'Test',
    shippingZipCode: '123-4567',
    shippingPrefName: 'Tokyo',
    shippingAddress1: 'Shibuya-ku',
    shippingPhone: '090-0000-0000',
    orderName: 'Orderer',
    orderZipCode: '765-4321',
    orderPrefName: 'Osaka',
    orderAddress1: 'Osaka-shi',
    orderPhone: '080-0000-0000',
    transporterCode: '1001',
    receiptIssueDate: '2025-04-01',
    receiptAmount: 5000,
    receiptAddress: 'Test Co. Ltd.',
    receiptTitle: 'Attn',
    receiptNote: 'As item charge',
  };

  it('Order number and shop code are mapped correctly', () => {
    const dto = convertCreateOrderFormToReceiptDto(baseForm);
    expect(dto.orderNo).toBe('ORD-001');
    expect(dto.custShopCode).toBe('SHOP-001');
  });

  it('Receipt fields are mapped correctly', () => {
    const dto = convertCreateOrderFormToReceiptDto(baseForm);
    expect(dto.dateReceipt).toBe('2025-04-01');
    expect(dto.amtReceipt).toBe(5000);
    expect(dto.receiptName).toBe('Test Co. Ltd.');
    expect(dto.honorific).toBe('Attn');
    expect(dto.receiptDescription).toBe('As item charge');
  });

  it('If receipt fields are empty, they are not included in the DTO', () => {
    const form: CreateOrderFormType = {
      ...baseForm,
      receiptIssueDate: '',
      receiptAmount: '',
      receiptAddress: '',
      receiptTitle: '',
      receiptNote: '',
    };
    const dto = convertCreateOrderFormToReceiptDto(form);
    expect(dto).not.toHaveProperty('dateReceipt');
    expect(dto).not.toHaveProperty('receiptName');
    expect(dto).not.toHaveProperty('honorific');
    expect(dto).not.toHaveProperty('receiptDescription');
  });
});

// ─── convertUpdateOrderFormToDto ──────────────────────────

describe('convertUpdateOrderFormToDto', () => {
  const baseForm: UpdateOrderFormType = {
    updateOrderItems: [
      {
        ecIdNo: 'EC-001',
        custOrderNo: 'CUST-001',
        qtyOrder: 3,
        originalQtyOrder: 2,
        isNew: false,
        siteAllocateState: 'Allocated',
        itemNo: 'ITEM-001',
        gtinCode: '123',
        itemName: 'Test Item',
        unitPrice: 1000,
        qtySiteAllocate: 2,
      },
    ],
    amtPurchaseTotal: 3000,
    amtPointUsing: 0,
    amtCouponUsing: 0,
    amtDiscount: 0,
    taxCost: 300,
    amtTotal: 3300,
    amtShippingCharge: 500,
    amtCodCharge: 0,
    amtWrappingCharge: 0,
    amtSundryCharge: 0,
    amtPaymentTotal: 3800,
    paymentMethodCode: 'CREDIT',
    cntPurchased: 1,
    cntSubscription: 0,
    isIssueReceipt: false,
    toOverseas: false,
    shippingName: 'Taro Test',
    shippingZipCode: '123-4567',
    shippingPrefName: 'Tokyo',
    shippingAddress1: 'Shibuya-ku 1-1-1',
    shippingPhone: '090-1234-5678',
    orderName: 'Orderer Taro',
    orderZipCode: '765-4321',
    orderPrefName: 'Osaka',
    orderAddress1: 'Osaka-shi 1-1-1',
    orderPhone: '080-1234-5678',
    transporterCode: '1001',
    delivSlipIssueMethodCode: 'method1',
    waitForConfirmFlag: false,
  };

  it('A quantity change of an existing item is mapped as qtyChange', () => {
    const dto = convertUpdateOrderFormToDto(baseForm, {
      orderNo: 'ORD-001',
      custShopCode: 'SHOP-001',
    });
    expect(dto.updateECOrderItems).toHaveLength(1);
    expect(dto.updateECOrderItems[0].qtyChange).toBe(3);
    expect(dto.updateECOrderItems[0].ecItemNo).toBe('ITEM-001');
  });

  it('Existing items whose quantity is unchanged are not included in updateECOrderItems', () => {
    const form: UpdateOrderFormType = {
      ...baseForm,
      updateOrderItems: [{ ...baseForm.updateOrderItems[0], qtyOrder: 2, originalQtyOrder: 2 }],
    };
    const dto = convertUpdateOrderFormToDto(form, {
      orderNo: 'ORD-001',
      custShopCode: 'SHOP-001',
    });
    expect(dto.updateECOrderItems).toHaveLength(0);
  });

  it('New items are mapped to addECOrderItems', () => {
    const form: UpdateOrderFormType = {
      ...baseForm,
      updateOrderItems: [
        ...baseForm.updateOrderItems,
        {
          ecIdNo: '',
          custOrderNo: '',
          qtyOrder: 5,
          originalQtyOrder: 0,
          isNew: true,
          siteAllocateState: '',
          itemNo: 'NEW-ITEM',
          gtinCode: '',
          itemName: 'New Item',
          unitPrice: 500,
          qtySiteAllocate: 0,
        },
      ],
    };
    const dto = convertUpdateOrderFormToDto(form, {
      orderNo: 'ORD-001',
      custShopCode: 'SHOP-001',
    });
    expect(dto.addECOrderItems).toHaveLength(1);
    expect(dto.addECOrderItems[0].ecItemNo).toBe('NEW-ITEM');
    expect(dto.addECOrderItems[0].qtyOrder).toBe(5);
  });

  it('If a new item has an empty itemNo, it is not included in addECOrderItems (skipped)', () => {
    const form: UpdateOrderFormType = {
      ...baseForm,
      updateOrderItems: [
        {
          ecIdNo: '',
          custOrderNo: '',
          qtyOrder: 1,
          originalQtyOrder: 0,
          isNew: true,
          siteAllocateState: '',
          itemNo: '',
          gtinCode: '',
          itemName: '',
          unitPrice: '',
          qtySiteAllocate: 0,
        },
      ],
    };
    const dto = convertUpdateOrderFormToDto(form, {
      orderNo: 'ORD-001',
      custShopCode: 'SHOP-001',
    });
    expect(dto.addECOrderItems).toHaveLength(0);
  });

  it('If a new item’s unitPrice is a number, it is included in the DTO', () => {
    const form: UpdateOrderFormType = {
      ...baseForm,
      updateOrderItems: [
        {
          ecIdNo: '',
          custOrderNo: '',
          qtyOrder: 1,
          originalQtyOrder: 0,
          isNew: true,
          siteAllocateState: '',
          itemNo: 'NEW-ITEM',
          gtinCode: '',
          itemName: '',
          unitPrice: 750,
          qtySiteAllocate: 0,
        },
      ],
    };
    const dto = convertUpdateOrderFormToDto(form, {
      orderNo: 'ORD-001',
      custShopCode: 'SHOP-001',
    });
    expect(dto.addECOrderItems[0].unitPrice).toBe(750);
  });

  it('For international orders, shippingCountryCode is included in the DTO', () => {
    const form: UpdateOrderFormType = {
      ...baseForm,
      toOverseas: true,
      shippingCountryCode: 'US',
    };
    const dto = convertUpdateOrderFormToDto(form, {
      orderNo: 'ORD-001',
      custShopCode: 'SHOP-001',
    });
    expect(dto.shippingCountryCode).toBe('US');
  });
});

// ─── convertOrderDetailToForm ─────────────────────────────

describe('convertOrderDetailToForm', () => {
  const baseDto: InternalGetECOrderDetailResponseDto = {
    orderNo: 'ORD-001',
    dateOrder: '2025-04-01',
    custShopCode: 'SHOP-001',
    details: [
      {
        ecId: 'EC-001',
        custOrderNo: 'CUST-001',
        itemNo: 'ITEM-001',
        gtinCode: '123',
        itemName: 'Test Item',
        unitPrice: 1000,
        qtyOrder: 2,
        qtySiteAllocate: 2,
        siteAllocateState: 'Allocated',
        salesPageURL: 'https://example.com/image.jpg',
      },
    ],
    amtPurchaseTotal: 2000,
    amtPaymentTotal: 2500,
    paymentMethodCode: 'CREDIT',
    toOverseas: false,
    shippingName: 'Taro Test',
    shippingZipCode: '123-4567',
    shippingPrefName: 'Tokyo',
    shippingAddress1: 'Shibuya-ku 1-1-1',
    shippingPhone: '090-1234-5678',
    orderName: 'Orderer Taro',
    orderZipCode: '765-4321',
    orderPrefName: 'Osaka',
    orderAddress1: 'Osaka-shi 1-1-1',
    orderPhone: '080-1234-5678',
  };

  it('Item lines are mapped correctly', () => {
    const form = convertOrderDetailToForm(baseDto);
    expect(form.updateOrderItems).toHaveLength(1);
    expect(form.updateOrderItems[0].ecIdNo).toBe('EC-001');
    expect(form.updateOrderItems[0].qtyOrder).toBe(2);
    expect(form.updateOrderItems[0].originalQtyOrder).toBe(2);
    expect(form.updateOrderItems[0].isNew).toBe(false);
  });

  it('null amount fields fall back to 0', () => {
    const dto = { ...baseDto, amtPurchaseTotal: null, amtPaymentTotal: null };
    const form = convertOrderDetailToForm(dto);
    expect(form.amtPurchaseTotal).toBe(0);
    expect(form.amtPaymentTotal).toBe(0);
  });

  it('toOverseas is true when shippingCountryCode is not JP', () => {
    const dto = { ...baseDto, shippingCountryCode: 'US' };
    const form = convertOrderDetailToForm(dto);
    expect(form.toOverseas).toBe(true);
  });

  it('toOverseas is false when shippingCountryCode is JP', () => {
    const dto = { ...baseDto, shippingCountryCode: 'JP' };
    const form = convertOrderDetailToForm(dto);
    expect(form.toOverseas).toBe(false);
  });

  it('If shippingCountryCode is null, the dto toOverseas flag is used', () => {
    const dto = { ...baseDto, shippingCountryCode: null, toOverseas: true };
    const form = convertOrderDetailToForm(dto);
    expect(form.toOverseas).toBe(true);
  });

  it('If delivSlipIssueMethodCode is null, fall back to undefined', () => {
    const dto = { ...baseDto, delivSlipIssueMethodCode: null };
    const form = convertOrderDetailToForm(dto);
    expect(form.delivSlipIssueMethodCode).toBeUndefined();
  });

  it('If delivSlipIssueMethodCode is only whitespace, fall back to undefined', () => {
    const dto = { ...baseDto, delivSlipIssueMethodCode: '   ' };
    const form = convertOrderDetailToForm(dto);
    expect(form.delivSlipIssueMethodCode).toBeUndefined();
  });

  it('If transporterCode is null, fall back to an empty string', () => {
    const dto = { ...baseDto, transporterCode: null };
    const form = convertOrderDetailToForm(dto);
    expect(form.transporterCode).toBe('');
  });

  it('If an optional string field is null, fall back to undefined', () => {
    const dto = {
      ...baseDto,
      shippingNamePhonetic: null,
      orderMemo: null,
      waitForConfirmReason: null,
    };
    const form = convertOrderDetailToForm(dto);
    expect(form.shippingNamePhonetic).toBeUndefined();
    expect(form.orderMemo).toBeUndefined();
    expect(form.waitForConfirmReason).toBeUndefined();
  });
});
