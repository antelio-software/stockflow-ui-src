import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from './api';

type AuthStore = {
  isAuthenticated: boolean;
  companyCode: string | null;
  companyName: string | null;
  allianceNo: string | null;
  setAuthState: (state: {
    isAuthenticated: boolean;
    companyCode: string | null;
    companyName: string | null;
    allianceNo: string | null;
  }) => void;
  switchCompany: (companyCode: string, companyName: string, allianceNo: string | null) => void;
  logout: () => Promise<void>;
  checkSession: () => Promise<boolean>;
  verifySession: () => Promise<boolean>;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      companyCode: null,
      companyName: null,
      allianceNo: null,
      setAuthState: (state) => {
        set(state);
      },
      switchCompany: (companyCode, companyName, allianceNo) => {
        set({ companyCode, companyName, allianceNo });
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (error) {
          console.warn('Logout failed:', error);
        } finally {
          set({
            isAuthenticated: false,
            companyCode: null,
            companyName: null,
            allianceNo: null,
          });
        }
      },
      checkSession: async () => {
        try {
          const company = await authApi.checkSession();
          if (company) {
            set({
              isAuthenticated: true,
              companyCode: company.companyCode,
              companyName: company.companyName,
              allianceNo: company.allianceNo,
            });
            return true;
          }
          await get().logout();
          return false;
        } catch (error) {
          console.error('Session validation failed:', error);
          return false;
        }
      },
      verifySession: async () => {
        try {
          const isValid = await authApi.verifySession();
          set({ isAuthenticated: isValid });
          return isValid;
        } catch (error) {
          console.error('Session verification failed:', error);
          set({ isAuthenticated: false });
          return false;
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        companyCode: state.companyCode,
        companyName: state.companyName,
        allianceNo: state.allianceNo,
      }),
    },
  ),
);

export async function checkAuth() {
  const { isAuthenticated, verifySession } = useAuthStore.getState();

  if (isAuthenticated) return true;
  return await verifySession();
}
