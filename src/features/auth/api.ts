import { ApiDef } from '../../shared/constants/apiDef';
import AxiosUtil, { isApiError, withErrorHandling } from '../../utils/axiosUtil';
import type {
  InternalGetCompaniesResponseDto,
  InternalGetGetCompanyToDisplayFirstResponseDto,
} from './dtos/account-info-dto';

export const authApi = {
  signin: withErrorHandling(async (email: string, password: string): Promise<void> => {
    await AxiosUtil.post<void>(ApiDef.internal.auth.signin(), { eMail: email, password });
  }, 'Signin failed'),

  signup: withErrorHandling(
    async (
      companyCode: string,
      companyName: string,
      email: string,
      password: string,
    ): Promise<void> => {
      await AxiosUtil.post<void>(ApiDef.internal.auth.signup(), {
        companyCode,
        companyName,
        eMail: email,
        password,
      });
    },
    'Signup failed',
  ),

  forgotPassword: withErrorHandling(async (email: string) => {
    await AxiosUtil.post<{ success: boolean }>(ApiDef.internal.auth.forgotPassword(), {
      eMail: email,
    });
  }, 'Forgot password failed'),

  resetPassword: withErrorHandling(
    async (token: string, email: string, password: string): Promise<void> => {
      await AxiosUtil.post<void>(ApiDef.internal.auth.resetPassword(), {
        token,
        eMail: email,
        newPassword: password,
      });
    },
    'Reset password failed',
  ),

  logout: withErrorHandling(async () => {
    await AxiosUtil.post(ApiDef.internal.auth.logout());
  }, 'Logout failed'),

  checkSession: async (): Promise<InternalGetGetCompanyToDisplayFirstResponseDto | null> => {
    try {
      const response = await AxiosUtil.get<InternalGetGetCompanyToDisplayFirstResponseDto>(
        ApiDef.internal.auth.checkSession(),
        { skipUnauthorizedRedirect: true },
      );
      return response.data;
    } catch (error) {
      if (isApiError(error) && (error.status === 401 || error.status === 404)) {
        return null;
      }
      throw error;
    }
  },

  verifySession: async (): Promise<boolean> => {
    try {
      await AxiosUtil.get(ApiDef.internal.auth.checkSession(), {
        skipUnauthorizedRedirect: true,
      });
      return true;
    } catch (error) {
      if (isApiError(error) && (error.status === 401 || error.status === 404)) {
        return false;
      }
      throw error;
    }
  },

  getCompanies: withErrorHandling(async (): Promise<InternalGetCompaniesResponseDto[]> => {
    const response = await AxiosUtil.get<InternalGetCompaniesResponseDto[]>(
      ApiDef.internal.auth.companies(),
    );
    return response.data;
  }, 'Failed to fetch companies'),
};
