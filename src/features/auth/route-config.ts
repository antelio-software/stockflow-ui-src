import { redirect } from '@tanstack/react-router';
import * as yup from 'yup';
import { PageDef, PageEnum } from '../../shared/constants/pageDef';
import Authenticated from './routes/_authenticated';
import AuthenticationPage from './routes/authenticate';
import ResetPasswordPage from './routes/resetPassword';
import ResetPasswordCompletePage from './routes/resetPasswordComplete';
import { checkAuth } from './store';
const resetPasswordSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      token: yup.string().optional(),
      email: yup.string().optional(),
    })
    .validateSync(search);
};
const authSearchValidation = (search: Record<string, unknown>) => {
  return yup
    .object({
      tab: yup.string().oneOf(['signin', 'signup', 'forgotPassword']).optional(),
      returnTo: yup.string().optional(),
      suspended: yup.string().oneOf(['true']).optional(),
    })
    .validateSync(search);
};
export const authRoutesConfig = {
  auth: {
    path: PageDef[PageEnum.LOGIN].path,
    component: AuthenticationPage,
    validateSearch: authSearchValidation,
  },
  resetPassword: {
    path: PageDef[PageEnum.RESET_PASSWORD].path,
    component: ResetPasswordPage,
    validateSearch: resetPasswordSearchValidation,
  },
  resetPasswordComplete: {
    path: PageDef[PageEnum.RESET_PASSWORD_COMPLETE].path,
    component: ResetPasswordCompletePage,
  },
  authenticated: {
    path: '/',
    component: Authenticated,
    beforeLoad: async () => {
      const isAuthenticated = await checkAuth();

      if (!isAuthenticated) {
        throw redirect({
          to: PageDef[PageEnum.LOGIN].path,
        });
      }

      if (location.pathname === '/') {
        throw redirect({
          to: PageDef[PageEnum.DASHBOARD].path,
        });
      }

      return {};
    },
  },
};
