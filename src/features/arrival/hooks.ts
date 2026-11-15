import { type UseQueryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queryKeys } from '../../shared/constants/queryKeys';
import { downloadCsvBlob, generateCsvFileName } from '../../shared/utils/csvDownload';
import type { ApiError } from '../../utils/axiosUtil';
import { arrivalApi } from './api';
import type { CancelArrivalPlanRequestDto } from './dtos/arrival-cancel-dto';
import type { InternalCsvExportArrivalHistoryRequestDto } from './dtos/arrival-history-dto';
import type { InternalGetPdfItemLabelRequestDto } from './dtos/arrival-item-label-dto';
import type {
  InternalCancelPOLabelRequestDto,
  InternalCancelPOLabelResponseDto,
  InternalGetPdfPOLabelMultiRequestDto,
  InternalGetPdfPOLabelSingleRequestDto,
} from './dtos/arrival-outer-label-dto';
import type { CreateArrivalPlanRequestDto } from './dtos/arrival-plan-create-dto';
import type {
  InternalCsvExportArrivalPlansRequestDto,
  InternalGetArrivalPlansResponseDto,
} from './dtos/arrival-plan-dto';
import type { UpdateArrivalPlanRequestDto } from './dtos/arrival-plan-update-dto';
import type {
  SearchArrivalHistoryConditionFormType,
  SearchArrivalPlansConditionFormType,
} from './form';

export const useArrivalPlansQuery = (searchCondition: SearchArrivalPlansConditionFormType) => {
  return useQuery({
    queryKey: queryKeys.arrival.plans(searchCondition),
    queryFn: () => arrivalApi.getArrivalPlans(searchCondition),
  });
};

export const useArrivalPlansQueryWithOptions = (
  searchCondition: SearchArrivalPlansConditionFormType,
  options?: Omit<
    UseQueryOptions<InternalGetArrivalPlansResponseDto, Error>,
    'queryKey' | 'queryFn'
  >,
) => {
  return useQuery({
    queryKey: queryKeys.arrival.plans(searchCondition),
    queryFn: () => arrivalApi.getArrivalPlans(searchCondition),
    ...options,
  });
};

export const useArrivalHistoryQuery = (searchCondition: SearchArrivalHistoryConditionFormType) => {
  return useQuery({
    queryKey: queryKeys.arrival.history(searchCondition),
    queryFn: () => arrivalApi.getArrivalHistory(searchCondition),
  });
};

export const useArrivalPlanMutation = () => {
  const queryClient = useQueryClient();

  const cancelMutation = useMutation({
    mutationFn: (requestBody: CancelArrivalPlanRequestDto) =>
      arrivalApi.cancelArrivalPlans(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.arrival.all() });
    },
  });

  const createMutation = useMutation({
    mutationFn: (requestBody: CreateArrivalPlanRequestDto) =>
      arrivalApi.createArrivalPlan(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.arrival.all() });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      itemPONo,
      requestBody,
    }: {
      itemPONo: string;
      requestBody: UpdateArrivalPlanRequestDto;
    }) => arrivalApi.updateArrivalPlan(itemPONo, requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.arrival.all() });
    },
  });

  return {
    cancelArrivalPlans: (
      requestBody: CancelArrivalPlanRequestDto,
      options?: {
        onSuccess?: () => void;
        onError?: (error: ApiError) => void;
      },
    ) => {
      cancelMutation.mutate(requestBody, {
        onSuccess: () => {
          options?.onSuccess?.();
        },
        onError: (error: ApiError) => {
          options?.onError?.(error);
        },
      });
    },
    isCanceling: cancelMutation.isPending,
    createArrivalPlan: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateArrivalPlan: (
      itemPONo: string,
      requestBody: UpdateArrivalPlanRequestDto,
      options?: {
        onSuccess?: () => void;
        onError?: (error: ApiError) => void;
      },
    ) => {
      updateMutation.mutate(
        { itemPONo, requestBody },
        {
          onSuccess: () => {
            options?.onSuccess?.();
          },
          onError: (error: ApiError) => {
            options?.onError?.(error);
          },
        },
      );
    },
    updateArrivalPlanAsync: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
};

export const useArrivalCsvImport = () => {
  return useMutation({
    mutationFn: ({
      characterEncoding,
      csvFile,
    }: {
      characterEncoding: string;
      csvFile: File;
    }) => arrivalApi.csvImport({ characterEncoding, csvFile }),
  });
};

export const useArrivalPlanCsvExport = () => {
  const mutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportArrivalPlansRequestDto;
      encodingHint?: string;
      formatName?: string;
    }) => arrivalApi.exportArrivalPlans(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(
          variables.formatName ?? t('arrival.plan:table.toolbar.export.fileName'),
          t('arrival.plan:title'),
        ),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportArrivalPlans: (
      params: InternalCsvExportArrivalPlansRequestDto,
      options?: {
        encodingHint?: string;
        formatName?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      mutation.mutate(
        { params, encodingHint: options?.encodingHint, formatName: options?.formatName },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExportingArrivalPlans: mutation.isPending,
  };
};

export const useArrivalHistoryCsvExport = () => {
  const mutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportArrivalHistoryRequestDto;
      encodingHint?: string;
      formatName?: string;
    }) => arrivalApi.exportArrivalHistory(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(
          variables.formatName ?? t('arrival.history:table.toolbar.export.fileName'),
          t('arrival.history:title'),
        ),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportArrivalHistory: (
      params: InternalCsvExportArrivalHistoryRequestDto,
      options?: {
        encodingHint?: string;
        formatName?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      mutation.mutate(
        { params, encodingHint: options?.encodingHint, formatName: options?.formatName },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExportingArrivalHistory: mutation.isPending,
  };
};

export const useDownloadItemLabelPdf = () => {
  const mutation = useMutation({
    mutationFn: (requestBody: InternalGetPdfItemLabelRequestDto) =>
      arrivalApi.downloadItemLabelPdf(requestBody),
    onSuccess: (data, variables) => {
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `item-label-${variables.printType}-${date}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });

  return {
    downloadItemLabelPdf: mutation.mutate,
    isDownloadingItemLabel: mutation.isPending,
  };
};

export const useDownloadOuterLabelPdf = () => {
  const mutation = useMutation({
    mutationFn: (requestBody: InternalGetPdfPOLabelSingleRequestDto) =>
      arrivalApi.downloadOuterLabelSinglePdf(requestBody),
    onSuccess: (data, variables) => {
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `outer-label-${variables.itemPONo}-${date}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });

  return {
    downloadOuterLabelPdf: mutation.mutate,
    isDownloadingOuterLabel: mutation.isPending,
  };
};

export const useDownloadOuterLabelMultiPdf = () => {
  const mutation = useMutation({
    mutationFn: (requestBody: InternalGetPdfPOLabelMultiRequestDto) =>
      arrivalApi.downloadOuterLabelMultiPdf(requestBody),
    onSuccess: (data) => {
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      const date = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `outer-label-multi-${date}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });

  return {
    downloadOuterLabelMultiPdf: mutation.mutate,
    isDownloadingOuterLabelMulti: mutation.isPending,
  };
};

export const useCancelOuterLabel = () => {
  const mutation = useMutation({
    mutationFn: (requestBody: InternalCancelPOLabelRequestDto) =>
      arrivalApi.cancelOuterLabel(requestBody),
  });

  return {
    cancelOuterLabel: (
      requestBody: InternalCancelPOLabelRequestDto,
      options?: {
        onSuccess?: (data: InternalCancelPOLabelResponseDto[]) => void;
        onError?: (error: ApiError) => void;
      },
    ) => {
      mutation.mutate(requestBody, {
        onSuccess: (data) => {
          options?.onSuccess?.(data);
        },
        onError: (error: ApiError) => {
          options?.onError?.(error);
        },
      });
    },
    isCancelingOuterLabel: mutation.isPending,
  };
};
