import { ApiDef } from '../../shared/constants/apiDef';
import { FEE_TYPE, INVOICE_ITEM_NAME } from '../../shared/constants/const';
import { withErrorHandling } from '../../utils/axiosUtil';
import AxiosUtil from '../../utils/axiosUtil';
import { SearchUtil } from '../../utils/searchUtil';
import type {
  CodDetailApiDto,
  CodDetailDto,
  CodListItemApiDto,
  CodListItemDto,
  FeeType,
  InboundFeeApiDto,
  InboundFeeDetailDto,
  InternalGetFeeDetailRequestDto,
  InternalGetFeeDetailResponseDto,
  InternalGetInvoiceDetailRequestDto,
  InternalGetInvoiceDetailResponseDto,
  InternalGetInvoiceListRequestDto,
  InternalGetInvoiceListResponseDto,
  InvoiceDetailApiDto,
  InvoiceFeeDto,
  InvoiceListItemApiDto,
  InvoiceListItemDto,
  OperationFeeApiDto,
  OperationFeeB2BApiDto,
  OperationFeeB2BDetailDto,
  OperationFeeB2CDetailDto,
  OptionFeeApiDto,
  OptionFeeDetailDto,
  OtherFeeApiDto,
  OtherFeeDetailDto,
  ReturnFeeApiDto,
  ReturnFeeDetailDto,
  StorageFeeApiDto,
  StorageFeeDetailDto,
} from './dtos/invoice-dto';

interface FeeDetailParams {
  yearMonth: string;
  offset?: number;
  limit?: number;
}

export interface DownloadFileResponse {
  blob: Blob;
  contentDisposition?: string;
}

const buildFeeQueryString = (params: FeeDetailParams) =>
  SearchUtil.buildApiQueryString({ offset: params.offset, limit: params.limit });

/**
 * Convert API COD DTO to internal DTO
 */
const convertCodListItem = (apiDto: CodListItemApiDto): CodListItemDto => {
  return {
    codYearMonth: apiDto.codYearMonth,
    issueDate: apiDto.dateIssue ?? null,
    scheduledPaymentDate: apiDto.dateCodSche ?? null,
    totalPaymentAmount: apiDto.amtCodTotal ?? null,
    codAmount: apiDto.amtCodCharge ?? null,
    codFee: apiDto.amtHundlingChargeCod ?? null,
    administrativeFee: apiDto.amtHundlingChargeBusiness ?? null,
    status: apiDto.codState ?? null,
  };
};

/**
 * Convert API DTO to internal DTO
 */
const convertInvoiceListItem = (apiDto: InvoiceListItemApiDto): InvoiceListItemDto => {
  return {
    invoiceMonth: apiDto.invYearMonth,
    invoiceNumber: apiDto.invNo ?? null,
    totalInvoiceAmount: apiDto.amtInvTotal, // required field
    subtotalBeforeDiscountTaxable: apiDto.amtSubTotal ?? null,
    discountSubtotalTaxable: apiDto.amtDiscountSubTotal ?? null,
    consumptionTax: apiDto.taxCostInv ?? null,
    subtotalNonTaxable: apiDto.amtNonTaxSubTotal ?? null,
    issueDate: apiDto.dateIssue ?? null,
    paymentDueDate: apiDto.dateInvDue ?? null,
    statusCode: apiDto.invStateCode,
  };
};

/**
 * Fee type mapping rules: category name keywords to fee type
 */
const FEE_TYPE_RULES = [
  { feeType: FEE_TYPE.OPERATION_FEE_TOB, keywords: ['B2B', 'TOB', 'B TO B'] },
  { feeType: FEE_TYPE.OPERATION_FEE_TOC, keywords: ['B2C', 'TOC', 'B TO C'] },
  { feeType: FEE_TYPE.STORAGE_FEE, keywords: ['STORAGE'] },
  { feeType: FEE_TYPE.INBOUND_FEE, keywords: ['INBOUND'] },
  { feeType: FEE_TYPE.OPTION_FEE, keywords: ['OPTION'] },
  { feeType: FEE_TYPE.RETURN_FEE, keywords: ['RETURN'] },
  { feeType: FEE_TYPE.OTHER_FEE, keywords: ['OTHER'] },
] satisfies { feeType: FeeType; keywords: string[] }[];

/**
 * Map category number and name to fee type
 */
const mapCategoryNoToFeeType = (_categoryNo: string, categoryName: string): FeeType => {
  const categoryNameUpper = categoryName.toUpperCase();

  for (const rule of FEE_TYPE_RULES) {
    if (rule.keywords.some((keyword) => categoryNameUpper.includes(keyword))) {
      return rule.feeType;
    }
  }

  return FEE_TYPE.OTHER_FEE;
};

/**
 * Convert API invoice detail DTO to internal DTO
 */
const convertInvoiceDetail = (apiDto: InvoiceDetailApiDto): InternalGetInvoiceDetailResponseDto => {
  const fees: InvoiceFeeDto[] = apiDto.invCategories.map((category) => {
    const feeType = mapCategoryNoToFeeType(category.invCategoryNo, category.invCategoryName);

    // Calculate total amount and item count from invItems
    const totalAmount = category.invItems.reduce((sum, item) => sum + item.amtInvCharge, 0);
    const qtyItemName =
      feeType === FEE_TYPE.OPERATION_FEE_TOB
        ? INVOICE_ITEM_NAME.DELIVERY_FEE
        : INVOICE_ITEM_NAME.SHIPPING_FEE;
    const totalQty = category.invItems
      .filter((item) => item.invItemName === qtyItemName)
      .reduce((sum, item) => sum + item.qty, 0);

    // Build breakdown for operation fees
    let breakdown = null;
    if (feeType === FEE_TYPE.OPERATION_FEE_TOC) {
      breakdown = {
        shippingFee:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.SHIPPING_FEE)
            ?.amtInvCharge ?? null,
        additionalFee:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.ADDITIONAL_FEE)
            ?.amtInvCharge ?? null,
        bundlingFee:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.BUNDLING_FEE)
            ?.amtInvCharge ?? null,
        itemCountDiscount:
          category.invItems.find(
            (item) => item.invItemName === INVOICE_ITEM_NAME.ITEM_COUNT_DISCOUNT,
          )?.amtInvCharge ?? null,
        deliveryFee: null,
        operationFee: null,
      };
    } else if (feeType === FEE_TYPE.OPERATION_FEE_TOB) {
      breakdown = {
        shippingFee: null,
        additionalFee: null,
        bundlingFee: null,
        itemCountDiscount: null,
        deliveryFee:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.DELIVERY_FEE)
            ?.amtInvCharge ?? null,
        operationFee:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.OPERATION_FEE)
            ?.amtInvCharge ?? null,
      };
    }

    // Build tax breakdown for other fee
    let taxBreakdown = null;
    if (feeType === FEE_TYPE.OTHER_FEE) {
      taxBreakdown = {
        taxable:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.TAXABLE)
            ?.amtInvCharge ?? null,
        nonTaxable:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.NON_TAXABLE)
            ?.amtInvCharge ?? null,
        exempt:
          category.invItems.find((item) => item.invItemName === INVOICE_ITEM_NAME.EXEMPT)
            ?.amtInvCharge ?? null,
      };
    }

    return {
      feeType,
      amount: totalAmount,
      itemCount: totalQty > 0 ? totalQty : null,
      breakdown,
      taxBreakdown,
    };
  });

  return {
    invoiceMonth: apiDto.invYearMonth,
    invoiceNumber: null, // API doesn't provide invoice number in detail response
    statusCode: apiDto.invStateCode,
    confirmedAt: null, // API doesn't provide confirmedAt in detail response
    fees,
  };
};

export const billingApi = {
  getInvoiceList: withErrorHandling(
    async (
      params: InternalGetInvoiceListRequestDto,
    ): Promise<InternalGetInvoiceListResponseDto> => {
      const queryParams: Record<string, string> = {};
      if (params.offset !== undefined) {
        queryParams.offset = String(params.offset);
      }
      if (params.limit !== undefined) {
        queryParams.limit = String(params.limit);
      }
      const queryString = SearchUtil.buildApiQueryString(queryParams);
      const url = `${ApiDef.internal.billing.invoice.list()}${queryString}`;
      const res = await AxiosUtil.get<InvoiceListItemApiDto[]>(url);
      const invoices = res.data.map(convertInvoiceListItem);

      return invoices;
    },
    'Failed to fetch invoice list',
  ),

  getInvoiceDetail: withErrorHandling(
    async (
      params: InternalGetInvoiceDetailRequestDto,
    ): Promise<InternalGetInvoiceDetailResponseDto> => {
      const url = ApiDef.internal.billing.invoice.detail(params.yearMonth);
      const res = await AxiosUtil.get<InvoiceDetailApiDto>(url);
      return convertInvoiceDetail(res.data);
    },
    'Failed to fetch invoice detail',
  ),

  downloadInvoice: withErrorHandling(async (yearMonth: string): Promise<DownloadFileResponse> => {
    const url = ApiDef.internal.billing.invoice.download(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return {
      blob: res.data,
      contentDisposition: res.headers?.['content-disposition'],
    };
  }, 'Failed to download invoice'),

  downloadCodInvoice: withErrorHandling(
    async (yearMonth: string): Promise<DownloadFileResponse> => {
      const url = ApiDef.internal.billing.cod.pdf(yearMonth);
      const res = await AxiosUtil.get<Blob>(url, {
        responseType: 'blob',
      });
      return {
        blob: res.data,
        contentDisposition: res.headers?.['content-disposition'],
      };
    },
    'Failed to download COD invoice',
  ),

  getFeeDetail: withErrorHandling(
    async (params: InternalGetFeeDetailRequestDto): Promise<InternalGetFeeDetailResponseDto> => {
      const queryString = SearchUtil.buildApiQueryString({
        offset: params.offset,
        limit: params.limit,
      });
      const url = `${ApiDef.internal.billing.fee.detail(params.yearMonth, params.feeType)}${queryString}`;
      const res = await AxiosUtil.get<InternalGetFeeDetailResponseDto>(url);
      return res.data;
    },
    'Failed to fetch fee detail',
  ),

  exportFeeDetail: withErrorHandling(async (yearMonth: string, feeType: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.export(yearMonth, feeType);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export fee detail'),

  /**
   * Get Operation Fee B2C detail
   */
  getOperationFeeB2CDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<OperationFeeB2CDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.operationFeeB2C(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<OperationFeeApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        totalCount: res.data.totalCount,
        totalQuantity: res.data.qtyOrderTotal,
        items: res.data.feeList,
      };
    },
    'Failed to fetch operation fee B2C detail',
  ),

  exportOperationFeeB2CDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportOperationFeeB2C(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export operation fee B2C detail'),

  /**
   * Get Operation Fee B2B detail
   */
  getOperationFeeB2BDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<OperationFeeB2BDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.operationFeeB2B(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<OperationFeeB2BApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        totalCount: res.data.totalCount,
        totalQuantity: res.data.qtyOrderTotal,
        items: res.data.feeList,
      };
    },
    'Failed to fetch operation fee B2B detail',
  ),

  exportOperationFeeB2BDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportOperationFeeB2B(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export operation fee B2B detail'),

  /**
   * Get Storage Fee detail
   */
  getStorageFeeDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<StorageFeeDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.storageFee(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<StorageFeeApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        firstOfMonthStock: res.data.firstOfMonthStock,
        totalCount: res.data.totalCount ?? 0,
        totalQuantity: res.data.qtyOrderTotal ?? 0,
        items: res.data.feeList ?? [],
      };
    },
    'Failed to fetch storage fee detail',
  ),

  exportStorageFeeDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportStorageFee(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export storage fee detail'),

  /**
   * Get Inbound Fee detail
   */
  getInboundFeeDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<InboundFeeDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.inboundFee(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<InboundFeeApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        totalCount: res.data.totalCount,
        items: res.data.feeList,
      };
    },
    'Failed to fetch inbound fee detail',
  ),

  exportInboundFeeDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportInboundFee(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export inbound fee detail'),

  /**
   * Get Option Fee detail
   */
  getOptionFeeDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<OptionFeeDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.optionFee(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<OptionFeeApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        totalCount: res.data.totalCount ?? 0,
        items: res.data.feeList ?? [],
      };
    },
    'Failed to fetch option fee detail',
  ),

  exportOptionFeeDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportOptionFee(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export option fee detail'),

  /**
   * Get Return Fee detail
   */
  getReturnFeeDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<ReturnFeeDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.returnFee(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<ReturnFeeApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        totalCount: res.data.totalCount ?? 0,
        items: res.data.feeList ?? [],
      };
    },
    'Failed to fetch return fee detail',
  ),

  exportReturnFeeDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportReturnFee(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export return fee detail'),

  /**
   * Get Other Fee detail
   */
  getOtherFeeDetail: withErrorHandling(
    async (params: FeeDetailParams): Promise<OtherFeeDetailDto> => {
      const url = `${ApiDef.internal.billing.fee.otherFee(params.yearMonth)}${buildFeeQueryString(params)}`;
      const res = await AxiosUtil.get<OtherFeeApiDto>(url);
      return {
        yearMonth: res.data.invYearMonth,
        totalCount: res.data.totalCount ?? 0,
        items: res.data.feeList ?? [],
      };
    },
    'Failed to fetch other fee detail',
  ),

  exportOtherFeeDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.fee.exportOtherFee(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export other fee detail'),

  exportCodDetail: withErrorHandling(async (yearMonth: string): Promise<Blob> => {
    const url = ApiDef.internal.billing.cod.exportCsv(yearMonth);
    const res = await AxiosUtil.get<Blob>(url, {
      responseType: 'blob',
    });
    return res.data;
  }, 'Failed to export COD detail'),

  /**
   * Get COD (Cash on Delivery) list
   */
  getCodList: withErrorHandling(async (): Promise<CodListItemDto[]> => {
    const url = ApiDef.internal.billing.cod.list();
    const res = await AxiosUtil.get<CodListItemApiDto[]>(url);
    return res.data.map(convertCodListItem);
  }, 'Failed to fetch COD list'),

  /**
   * Get COD (Cash on Delivery) detail
   */
  getCodDetail: withErrorHandling(async (params: FeeDetailParams): Promise<CodDetailDto> => {
    const url = `${ApiDef.internal.billing.cod.detail(params.yearMonth)}${buildFeeQueryString(params)}`;
    const res = await AxiosUtil.get<CodDetailApiDto>(url);
    return {
      codYearMonth: res.data.codYearMonth,
      totalCount: res.data.totalCount ?? 0,
      items: res.data.details ?? [],
    };
  }, 'Failed to fetch COD detail'),
};
