import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { t } from 'i18next';
import { queryKeys } from '../../shared/constants/queryKeys';
import { downloadCsvBlob, generateCsvFileName } from '../../shared/utils/csvDownload';
import { orderApi } from '../orders/api';
import type {
  InternalGetECOrderDetailRequestDto,
  InternalGetECOrderDetailResponseDto,
} from '../orders/dtos/ec-order-update-dto';
import { deliveryApi } from './api';
import type { InternalCreateDeliveryRequestDto } from './dtos/delivery-create-dto';
import type {
  InternalCsvExportDeliveryInstructionsRequestDto,
  InternalGetDeliveryInstructionsRequestDto,
} from './dtos/delivery-instruction-dto';

export const useDeliveryInstructionsQuery = (params: InternalGetDeliveryInstructionsRequestDto) => {
  return useQuery({
    queryKey: queryKeys.deliveries.list(params),
    queryFn: () => deliveryApi.getDeliveryInstructions(params),
    placeholderData: keepPreviousData,
  });
};

export const useDeliveryInstructionMutations = () => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (orderNo: string) => deliveryApi.deleteDeliveryInstruction(orderNo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deliveries.all() });
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (orderNos: string[]) => deliveryApi.deleteDeliveryInstructions(orderNos),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deliveries.all() });
    },
  });

  return {
    deleteDeliveryInstruction: deleteMutation.mutate,
    bulkDeleteDeliveryInstructions: bulkDeleteMutation.mutate,
    isDeleting: deleteMutation.isPending || bulkDeleteMutation.isPending,
  };
};

export const useDeliveryCsvExport = () => {
  const mutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportDeliveryInstructionsRequestDto;
      encodingHint?: string;
      formatName?: string;
    }) => deliveryApi.csvExportDeliveryInstructions(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(
          variables.formatName ?? t('delivery.list:table.toolbar.export.fileName'),
          t('delivery.list:title'),
        ),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportDeliveryInstructions: (
      params: InternalCsvExportDeliveryInstructionsRequestDto,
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
    isExportingDeliveryInstructions: mutation.isPending,
  };
};

export const useDeliveryInstructionDetailQuery = ({
  orderNo,
  custShopCode,
}: InternalGetECOrderDetailRequestDto) => {
  return useQuery<InternalGetECOrderDetailResponseDto>({
    queryKey: queryKeys.deliveries.detail({ orderNo, custShopCode }),
    queryFn: () => orderApi.getOrderDetail({ orderNo, custShopCode }),
    enabled: Boolean(orderNo && custShopCode),
  });
};

export const useCreateDeliveryInstructionMutation = () => {
  const queryClient = useQueryClient();
  const createMutation = useMutation({
    mutationFn: (requestBody: InternalCreateDeliveryRequestDto) =>
      deliveryApi.createDeliveryInstruction(requestBody),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deliveries.all() });
    },
  });

  return {
    createDeliveryInstruction: createMutation.mutateAsync,
    isCreatingDeliveryInstruction: createMutation.isPending,
  };
};
export const useDeliveryCsvImportMutation = () => {
  return useMutation({
    mutationFn: (params: {
      custShopCode: string;
      characterEncoding: string;
      csvFile: File;
    }) => deliveryApi.uploadDeliveryCsv(params),
  });
};
