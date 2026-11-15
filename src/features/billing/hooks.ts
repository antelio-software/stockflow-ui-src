import { useQuery } from '@tanstack/react-query';
import { useMutation } from '@tanstack/react-query';
import { queryKeys } from '../../shared/constants/queryKeys';
import { billingApi } from './api';
import type {
  CodDetailDto,
  CodListItemDto,
  InboundFeeDetailDto,
  InternalGetFeeDetailRequestDto,
  InternalGetInvoiceDetailRequestDto,
  InternalGetInvoiceListRequestDto,
  OperationFeeB2BDetailDto,
  OperationFeeB2CDetailDto,
  OptionFeeDetailDto,
  OtherFeeDetailDto,
  ReturnFeeDetailDto,
  StorageFeeDetailDto,
} from './dtos/invoice-dto';

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

const getFileNameFromContentDisposition = (contentDisposition?: string): string | null => {
  if (!contentDisposition) return null;

  const filenameStarMatch = contentDisposition.match(/filename\*\s*=\s*([^;]+)/i);
  if (filenameStarMatch?.[1]) {
    const rawValue = filenameStarMatch[1].trim().replace(/^"(.*)"$/, '$1');
    const utf8PrefixMatch = rawValue.match(/^UTF-8''(.*)$/i);
    const encodedFileName = utf8PrefixMatch ? utf8PrefixMatch[1] : rawValue;
    try {
      return decodeURIComponent(encodedFileName);
    } catch {
      return encodedFileName;
    }
  }

  const filenameMatch = contentDisposition.match(/filename\s*=\s*([^;]+)/i);
  if (filenameMatch?.[1]) {
    return filenameMatch[1].trim().replace(/^"(.*)"$/, '$1');
  }

  return null;
};

const toFileDate = (yearMonth: string) => yearMonth.replace(/-/g, '');

export const useInvoiceListQuery = (params: InternalGetInvoiceListRequestDto) => {
  return useQuery({
    queryKey: queryKeys.billing.invoice.list(params),
    queryFn: () => billingApi.getInvoiceList(params),
  });
};

export const useInvoiceDetailQuery = (params: InternalGetInvoiceDetailRequestDto) => {
  return useQuery({
    queryKey: queryKeys.billing.invoice.detail(params.yearMonth),
    queryFn: () => billingApi.getInvoiceDetail(params),
  });
};

export const useFeeDetailQuery = (params: InternalGetFeeDetailRequestDto) => {
  return useQuery({
    queryKey: queryKeys.billing.fee.detail(params),
    queryFn: () => billingApi.getFeeDetail(params),
  });
};

interface DownloadInvoiceParams {
  yearMonth: string;
  companyCode: string;
  companyName: string;
  invoiceNumber: string;
}

const formatInvoiceYearMonth = (yearMonth: string): string => {
  const [year, month] = yearMonth.split('-');
  return `${year}-${month}`;
};

export const useDownloadInvoice = () => {
  return useMutation({
    mutationFn: async (params: DownloadInvoiceParams) => {
      const { blob, contentDisposition } = await billingApi.downloadInvoice(params.yearMonth);
      const fallbackFileName = `${params.companyCode}_${params.companyName} Invoice_${formatInvoiceYearMonth(params.yearMonth)}_${params.invoiceNumber}.pdf`;
      const fileName = getFileNameFromContentDisposition(contentDisposition) ?? fallbackFileName;
      downloadBlob(blob, fileName);
    },
  });
};

interface DownloadCodInvoiceParams {
  yearMonth: string;
  companyCode: string;
  companyName: string;
}

const formatCodYearMonth = (yearMonth: string): string => {
  const [year, month] = yearMonth.split('-');
  return `${year}-${Number(month)}`;
};

export const useDownloadCodInvoice = () => {
  return useMutation({
    mutationFn: async (params: DownloadCodInvoiceParams) => {
      const { blob, contentDisposition } = await billingApi.downloadCodInvoice(params.yearMonth);
      const fallbackFileName = `${params.companyCode}_${params.companyName} Attn: Cash on Delivery Statement_${formatCodYearMonth(params.yearMonth)}.pdf`;
      const fileName = getFileNameFromContentDisposition(contentDisposition) ?? fallbackFileName;
      downloadBlob(blob, fileName);
    },
  });
};

export const useOperationFeeB2CDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<OperationFeeB2CDetailDto>({
    queryKey: ['billing', 'operation-fee-b2c', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getOperationFeeB2CDetail(params),
  });
};

export const useExportOperationFeeB2CDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportOperationFeeB2CDetail(yearMonth);
      downloadBlob(blob, `OperationFeeB2C_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useOperationFeeB2BDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<OperationFeeB2BDetailDto>({
    queryKey: ['billing', 'operation-fee-b2b', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getOperationFeeB2BDetail(params),
  });
};

export const useExportOperationFeeB2BDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportOperationFeeB2BDetail(yearMonth);
      downloadBlob(blob, `OperationFeeB2B_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useStorageFeeDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<StorageFeeDetailDto>({
    queryKey: ['billing', 'storage-fee', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getStorageFeeDetail(params),
  });
};

export const useExportStorageFeeDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportStorageFeeDetail(yearMonth);
      downloadBlob(blob, `StorageFee_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useInboundFeeDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<InboundFeeDetailDto>({
    queryKey: ['billing', 'inbound-fee', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getInboundFeeDetail(params),
  });
};

export const useExportInboundFeeDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportInboundFeeDetail(yearMonth);
      downloadBlob(blob, `InboundFee_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useOptionFeeDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<OptionFeeDetailDto>({
    queryKey: ['billing', 'option-fee', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getOptionFeeDetail(params),
  });
};

export const useExportOptionFeeDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportOptionFeeDetail(yearMonth);
      downloadBlob(blob, `OptionFee_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useExportCodDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportCodDetail(yearMonth);
      downloadBlob(blob, `COD Statement_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useCodListQuery = () => {
  return useQuery<CodListItemDto[]>({
    queryKey: ['billing', 'cod-list'],
    queryFn: () => billingApi.getCodList(),
  });
};

export const useReturnFeeDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<ReturnFeeDetailDto>({
    queryKey: ['billing', 'return-fee', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getReturnFeeDetail(params),
  });
};

export const useExportReturnFeeDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportReturnFeeDetail(yearMonth);
      downloadBlob(blob, `ReturnFee_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useOtherFeeDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<OtherFeeDetailDto>({
    queryKey: ['billing', 'other-fee', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getOtherFeeDetail(params),
  });
};

export const useExportOtherFeeDetail = () => {
  return useMutation({
    mutationFn: async (yearMonth: string) => {
      const blob = await billingApi.exportOtherFeeDetail(yearMonth);
      downloadBlob(blob, `OtherFee_${toFileDate(yearMonth)}.csv`);
    },
  });
};

export const useCodDetailQuery = (params: {
  yearMonth: string;
  offset?: number;
  limit?: number;
}) => {
  return useQuery<CodDetailDto>({
    queryKey: ['billing', 'cod-detail', params.yearMonth, params.offset, params.limit],
    queryFn: () => billingApi.getCodDetail(params),
  });
};
