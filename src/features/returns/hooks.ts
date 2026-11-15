import { useMutation, useQuery } from '@tanstack/react-query';
import { t } from 'i18next';
import { queryKeys } from '../../shared/constants/queryKeys';
import { downloadCsvBlob, generateCsvFileName } from '../../shared/utils/csvDownload';
import { returnsApi } from './api';
import type { InternalCsvExportReturnsRequestDto } from './dtos/returned-dto';
import type { SearchReturnsConditionFormType } from './form';

export const useReturnsQuery = (searchCondition: SearchReturnsConditionFormType) => {
  return useQuery({
    queryKey: queryKeys.returns.list(searchCondition),
    queryFn: () => returnsApi.getReturns(searchCondition),
  });
};

export const useReturnCsvExport = () => {
  const exportMutation = useMutation({
    mutationFn: (variables: {
      params: InternalCsvExportReturnsRequestDto;
      encodingHint?: string;
    }) => returnsApi.csvExportReturns(variables.params),
    onSuccess: async (data, variables) => {
      await downloadCsvBlob({
        blob: data,
        fileName: generateCsvFileName(t('return.list:table.toolbar.export.fileName')),
        encodingHint: variables.encodingHint,
      });
    },
  });

  return {
    exportReturns: (
      params: InternalCsvExportReturnsRequestDto,
      options?: {
        encodingHint?: string;
        onSuccess?: () => void;
        onError?: () => void;
      },
    ) =>
      exportMutation.mutate(
        { params, encodingHint: options?.encodingHint },
        {
          onSuccess: () => options?.onSuccess?.(),
          onError: () => options?.onError?.(),
        },
      ),
    isExporting: exportMutation.isPending,
  };
};
