import { toast } from '@acme/design-system';
import { useMutation } from '@tanstack/react-query';
import { t } from 'i18next';
import { useCallback, useEffect } from 'react';
import type { ApiError } from '../../utils/axiosUtil';
import { authApi } from './api';
import { useAuthStore } from './store';

export const useAuth = () => {
  const store = useAuthStore();

  const logout = useCallback(() => {
    return store.logout();
  }, [store]);

  return {
    // State
    isAuthenticated: store.isAuthenticated,
    companyCode: store.companyCode,
    companyName: store.companyName,

    // Actions
    logout,
    checkSession: store.checkSession,
  };
};

export const useSession = () => {
  const verifySession = useAuthStore((state) => state.verifySession);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  return { isAuthenticated };
};

export const useAuthMutations = () => {
  const { logout } = useAuthStore();

  const signinMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.signin(email, password),
    onSuccess: () => {
      useAuthStore.getState().checkSession();
    },
    onError: (error: ApiError) => {
      toast.error(error.message || t('auth.signin:form.error.default.message'));
    },
  });

  const signupMutation = useMutation({
    mutationFn: ({
      companyCode,
      companyName,
      email,
      password,
    }: { companyCode: string; companyName: string; email: string; password: string }) =>
      authApi.signup(companyCode, companyName, email, password),
    onError: (error: ApiError) => {
      toast.error(error.message || t('auth.signup:form.error.default.message'));
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: ({ email }: { email: string }) => authApi.forgotPassword(email),
    onError: (error: ApiError) => {
      toast.error(error.message || t('auth.forgot-password:form.error.default.message'));
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ token, password, email }: { token: string; password: string; email: string }) =>
      authApi.resetPassword(token, email, password),
    onError: (error: ApiError) => {
      toast.error(error.message || t('auth.reset-password:form.error.default.message'));
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => logout(),
    onError: (error: ApiError) => {
      toast.error(error.message || t('logout.errorMessage'));
    },
  });

  return {
    signin: signinMutation.mutate,
    signup: signupMutation.mutate,
    forgotPassword: forgotPasswordMutation.mutate,
    resetPassword: resetPasswordMutation.mutate,
    logout: logoutMutation.mutate,
    isSigningIn: signinMutation.isPending,
    isSigningUp: signupMutation.isPending,
    isForgettingPassword: forgotPasswordMutation.isPending,
    isResettingPassword: resetPasswordMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
