import { toast } from '@acme/design-system';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { getErrorMessage } from '../../../utils/axiosUtil';
import { changePasswordApi } from './api';
import type { ChangePasswordFormValues, ChangePasswordRequestDto } from './dtos/dto';

const mapFormToRequest = (values: ChangePasswordFormValues): ChangePasswordRequestDto => ({
  oldPassword: values.currentPassword,
  newPassword: values.newPassword,
});

export const useChangePasswordMutation = () => {
  return useMutation({
    mutationFn: async (values: ChangePasswordFormValues) => {
      const payload = mapFormToRequest(values);
      return changePasswordApi.changePassword(payload);
    },
    onSuccess: () => {
      toast.success(t('setting.change-password:form.successMessage'));
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, t('setting.change-password:form.errorMessage')));
    },
  });
};
