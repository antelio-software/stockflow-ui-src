import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../shared/constants/queryKeys';
import type { ApiError } from '../../../utils/axiosUtil';
import { authApi } from '../../auth/api';
import { mapFormToUpdateRequest, profileApi } from './api';
import type { InternalGetAccountSettingsResponseDto } from './dto';
import type { ProfileFormType } from './form';

export const useProfileQuery = () => {
  return useQuery<InternalGetAccountSettingsResponseDto>({
    queryKey: [queryKeys.profile],
    queryFn: () => profileApi.getAccountSettings(),
  });
};

export const useAccountCompaniesQuery = () => {
  return useQuery({
    queryKey: queryKeys.auth.companies(),
    queryFn: () => authApi.getCompanies(),
  });
};

export const useProfileMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      formData: ProfileFormType;
      originalData?: InternalGetAccountSettingsResponseDto;
    }): Promise<InternalGetAccountSettingsResponseDto> => {
      try {
        const updateData = mapFormToUpdateRequest(params.formData, params.originalData);
        return await profileApi.updateAccountSettings(updateData);
      } catch (error) {
        // Convert synchronous errors to ApiError format
        if (error instanceof Error && !('status' in error)) {
          const apiError: ApiError = {
            name: 'ApiError',
            message: error.message,
            status: 400,
          };
          throw apiError;
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKeys.profile] });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.companies() });
    },
  });
};
