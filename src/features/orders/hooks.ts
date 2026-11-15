import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queryKeys } from '../../shared/constants/queryKeys';
import { downloadCsvBlob, generateCsvFileName } from '../../shared/utils/csvDownload';
import type { ApiError } from '../../utils/axiosUtil';
import { orderApi } from './api';
import type {
  InternalCsvExportECOrdersRequestDto,
  InternalDeleteECOrdersRequestDto,
  InternalGetCsvImportEcOrdersResultsRequestDto,
  InternalSetWaitForConfirmECOrdersRequestDto,
  InternalSetWaitForConfirmECOrdersResponseDto,
  InternalUpsertOrderReceiptRequestDto,
} from './dtos/ec-order-dto';
import { convertCreateOrderFormToDto } from './dtos/ec-order-dto';
import type {
  InternalGetECOrderIncludingListRequestDto,
  InternalGetECOrderIncludingListResponseDto,
  InternalSetECOrderIncludingRequestDto,
  InternalSetECOrderIncludingResponseDto,
} from './dtos/order-including-dto';
import type {
  InternalCsvExportShippedRequestDto,
  InternalGetShippedRequestDto,
} from './dtos/order-shipped-dto';
import type { CreateOrderFormType, SearchOrdersConditionFormType } from './form/order-create-form';

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const useOrdersQuery = (searchCondition: SearchOrdersConditionFormType) => {
  return useQuery({
    queryKey: queryKeys.orders.list(searchCondition),
    queryFn: () => orderApi.getOrders(searchCondition),
  });
};

export const useShippedOrdersQuery = (params: InternalGetShippedRequestDto) => {
  return useQuery({
    queryKey: queryKeys.orders.shipped.list(params),
    queryFn: () => orderApi.getShippedOrders(params),
    placeholderData: keepPreviousData,
  });
};

export const useShippedCsvExport = () => {
  const exportMutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportShippedRequestDto;
      encodingHint?: string;
      formatName?: string;
    }) => orderApi.csvExportShipped(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(
          variables.formatName ?? t('order.shipped-list:table.toolbar.exportMenu.fileName'),
          t('order.shipped-list:title'),
        ),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportShipped: (
      params: InternalCsvExportShippedRequestDto,
      options?: {
        encodingHint?: string;
        formatName?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      exportMutation.mutate(
        { params, encodingHint: options?.encodingHint, formatName: options?.formatName },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExporting: exportMutation.isPending,
  };
};

export const useShippedDelivSlipPdfDownload = () => {
  const downloadMutation = useMutation<Blob, ApiError, { custShopCode: string; orderNo: string }>({
    mutationFn: ({ custShopCode, orderNo }) =>
      orderApi.downloadShippedDelivSlipPdf(custShopCode, orderNo),
    onSuccess: (blob, variables) => {
      downloadBlob(blob, `Delivery Slip_${variables.orderNo}.pdf`);
    },
  });

  return {
    downloadDelivSlipPdf: (
      params: { custShopCode: string; orderNo: string },
      options?: {
        onSuccess?: () => void;
        onError?: (error: ApiError) => void;
      },
    ) =>
      downloadMutation.mutate(params, {
        onSuccess: () => options?.onSuccess?.(),
        onError: (error) => options?.onError?.(error),
      }),
    isDownloadingDelivSlipPdf: downloadMutation.isPending,
  };
};

export const useOrderImportHistoryQuery = (
  params: InternalGetCsvImportEcOrdersResultsRequestDto,
) => {
  return useQuery({
    queryKey: queryKeys.orders.importHistory(params),
    queryFn: () => orderApi.getCsvImportResults(params),
  });
};

export const useOrderImportResultQuery = (batchNo: string) => {
  return useQuery({
    queryKey: queryKeys.orders.importResult(batchNo),
    queryFn: () => {
      if (!batchNo) {
        throw new Error('batchNo is required');
      }
      return orderApi.getCsvImportResultDetail(batchNo);
    },
    enabled: !!batchNo,
  });
};

export const useOrderMutation = () => {
  const queryClient = useQueryClient();

  const bulkDeleteMutation = useMutation({
    mutationFn: (requestBody: InternalDeleteECOrdersRequestDto) =>
      orderApi.deleteOrders(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });

  const bulkUpdateWaitForConfirmMutation = useMutation<
    InternalSetWaitForConfirmECOrdersResponseDto[],
    ApiError,
    InternalSetWaitForConfirmECOrdersRequestDto
  >({
    mutationFn: (requestBody) => orderApi.updateWaitForConfirmOrders(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });

  return {
    bulkDeleteOrders: bulkDeleteMutation.mutate,
    bulkDeleteOrdersAsync: bulkDeleteMutation.mutateAsync,
    isDeleting: bulkDeleteMutation.isPending,
    bulkUpdateWaitForConfirmOrders: bulkUpdateWaitForConfirmMutation.mutate,
    isSettingWaitForConfirm: bulkUpdateWaitForConfirmMutation.isPending,
  };
};

export const useOrderCsvExport = () => {
  const exportMutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportECOrdersRequestDto;
      encodingHint?: string;
      formatName?: string;
    }) => orderApi.csvExportOrders(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(
          variables.formatName ?? t('order.list:table.toolbar.export.fileName'),
          t('order.list:title'),
        ),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportOrders: (
      params: InternalCsvExportECOrdersRequestDto,
      options?: {
        encodingHint?: string;
        formatName?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      exportMutation.mutate(
        { params, encodingHint: options?.encodingHint, formatName: options?.formatName },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    exportOrdersAsync: (
      params: InternalCsvExportECOrdersRequestDto,
      options?: {
        encodingHint?: string;
        formatName?: string;
      },
    ) =>
      exportMutation.mutateAsync({
        params,
        encodingHint: options?.encodingHint,
        formatName: options?.formatName,
      }),
    isExporting: exportMutation.isPending,
  };
};

export const useOrderCsvImportRequest = () => {
  return useMutation({
    mutationFn: ({
      importFormatId,
      characterEncoding,
      ecOrderCsv,
      itemCsv,
    }: {
      importFormatId: string;
      characterEncoding: string;
      ecOrderCsv: File;
      itemCsv?: File | null;
    }) =>
      orderApi.csvImportRequest({
        importFormatId,
        characterEncoding,
        ecOrderCsv,
        itemCsv: itemCsv ?? undefined,
      }),
  });
};

export const useOrderCsvImportExecute = () => {
  return useMutation({
    mutationFn: ({
      batchNo,
      importFormatId,
      characterEncoding,
      ecOrderCsv,
      itemCsv,
    }: {
      batchNo: string;
      importFormatId: string;
      characterEncoding: string;
      ecOrderCsv: File;
      itemCsv?: File | null;
    }) =>
      orderApi.csvImportExecute({
        batchNo,
        importFormatId,
        characterEncoding,
        ecOrderCsv,
        itemCsv: itemCsv ?? undefined,
      }),
  });
};

export const useOrderCsvTemplateDownload = () => {
  const templateMutation = useMutation({
    mutationFn: ({ importFormatId }: { importFormatId: string; formatName: string }) =>
      orderApi.getCsvImportTemplate(importFormatId),
    onSuccess: async (data, { formatName }) => {
      await downloadCsvBlob({
        blob: data,
        fileName: `${formatName}_${new Date().toISOString().split('T')[0]}.csv`,
      });
    },
  });

  return {
    downloadOrderTemplate: templateMutation.mutateAsync,
    isDownloadingOrderTemplate: templateMutation.isPending,
  };
};

export const useCreateOrderMutation = () => {
  const queryClient = useQueryClient();

  const createOrderMutation = useMutation({
    mutationFn: async (formData: CreateOrderFormType) => {
      const requestBody = convertCreateOrderFormToDto(formData);
      return orderApi.createOrder(requestBody);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });

  return {
    createOrder: createOrderMutation.mutateAsync,
    isCreatingOrder: createOrderMutation.isPending,
  };
};

export const useUpsertOrderReceiptMutation = () => {
  const queryClient = useQueryClient();

  const upsertOrderReceiptMutation = useMutation({
    mutationFn: (requestBody: InternalUpsertOrderReceiptRequestDto) =>
      orderApi.upsertOrderReceipt(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });

  return {
    upsertOrderReceipt: upsertOrderReceiptMutation.mutateAsync,
    isUpsertingOrderReceipt: upsertOrderReceiptMutation.isPending,
  };
};

export const useOrderDetailQuery = (orderNo: string, custShopCode: string) => {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderNo),
    queryFn: () => orderApi.getOrderDetail({ orderNo, custShopCode }),
    enabled: !!orderNo && !!custShopCode,
  });
};

export const useDeleteOrderDetailMutation = () => {
  const queryClient = useQueryClient();

  const deleteOrderDetailMutation = useMutation({
    mutationFn: (ecId: string) => orderApi.deleteOrderDetail(ecId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });

  return {
    deleteOrderDetail: deleteOrderDetailMutation.mutateAsync,
    isDeletingOrderDetail: deleteOrderDetailMutation.isPending,
  };
};

export const useUpdateOrderMutation = () => {
  const queryClient = useQueryClient();

  const updateOrderMutation = useMutation({
    mutationFn: orderApi.updateOrder,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(variables.orderNo) });
    },
  });

  return {
    updateOrder: updateOrderMutation.mutateAsync,
    isUpdatingOrder: updateOrderMutation.isPending,
  };
};

export const useIncludingListQuery = (params: InternalGetECOrderIncludingListRequestDto) => {
  return useQuery<InternalGetECOrderIncludingListResponseDto>({
    queryKey: queryKeys.orders.including.list(params),
    queryFn: () => orderApi.getIncludingList(params),
    placeholderData: keepPreviousData,
  });
};

export const useSetOrderIncludingMutation = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    InternalSetECOrderIncludingResponseDto[],
    ApiError,
    InternalSetECOrderIncludingRequestDto
  >({
    mutationFn: (requestBody) => orderApi.setIncluding(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.including.all() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all() });
    },
  });

  return mutation;
};
