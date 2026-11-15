import { ApiDef } from '../../../shared/constants/apiDef';
import { AxiosUtil, withErrorHandling } from '../../../utils/axiosUtil';
import type { ChangePasswordRequestDto, ChangePasswordResponseDto } from './dtos/dto';

export const changePasswordApi = {
  changePassword: withErrorHandling(
    async (request: ChangePasswordRequestDto): Promise<ChangePasswordResponseDto> => {
      const url = ApiDef.internal.auth.changePassword();
      const response = await AxiosUtil.put<ChangePasswordResponseDto, ChangePasswordRequestDto>(
        url,
        request,
      );
      return response.data;
    },
    'Failed to change password',
  ),
};
