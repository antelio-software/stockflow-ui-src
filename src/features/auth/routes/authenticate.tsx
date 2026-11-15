import {
  Button,
  HintCircleIcon,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@acme/design-system';
import { useQuery } from '@tanstack/react-query';
import { Navigate, useSearch } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import authPageBgImage from '../../../assets/authenticationPage.svg';
import logoPath from '../../../assets/stockflowLogo.svg';
import { CACHE_TIMES } from '../../../shared/constants/cache';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import { queryKeys } from '../../../shared/constants/queryKeys';
import Loading from '../../../shared/layout/components/Loading';
import RightHelpSidebar from '../../../shared/layout/components/RightHelpSidebar';
import { useUiStore } from '../../../shared/layout/store';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { SigninForm } from '../components/SigninForm';
import { SignupForm } from '../components/SignupForm';
import { normalizeReturnToPath } from '../returnTo';
import { useAuthStore } from '../store';

export default function AuthenticatePage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const verifySession = useAuthStore((state) => state.verifySession);
  const { t } = useTranslation();
  const search = useSearch({ strict: false }) as { tab?: string; returnTo?: string };
  const initialTab = ['signin', 'signup', 'forgotPassword'].includes(search.tab ?? '')
    ? (search.tab ?? 'signin')
    : 'signin';
  const [tab, setTab] = useState<string>(initialTab);
  const { setHelpSidebarOpen, isOpenHelpSidebar } = useUiStore();

  const { isLoading } = useQuery({
    queryKey: queryKeys.auth.session,
    queryFn: async () => {
      if (!isAuthenticated) {
        await verifySession();
      }
      return { validated: true };
    },
    staleTime: CACHE_TIMES.LONG,
    retry: false,
  });
  const returnTo = normalizeReturnToPath(search.returnTo);

  useEffect(() => {
    if (!isAuthenticated || returnTo == null) {
      return;
    }

    window.location.replace(returnTo);
  }, [isAuthenticated, returnTo]);

  if (isLoading) {
    return <Loading />;
  }

  if (isAuthenticated) {
    if (returnTo != null) {
      return <Loading />;
    }
    return <Navigate to={PageDef[PageEnum.DASHBOARD].path} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row md:flex-nowrap relative bg-white">
      {/* Left: login part — when auth image shown (desktop), origin left; mobile centered */}
      <div className="flex-1 flex flex-col justify-center items-start max-w-4xl md:justify-center max-md:items-center md:items-start px-4 py-6 md:px-12 md:py-10 w-full min-h-[100dvh] md:min-h-0 bg-white md:min-w-0">
        <div className="w-full md:justify-center md:items-start lg:px-12">
          {/* Logo - left-aligned on desktop like image */}
          <div className="mt-2 md:mt-0 w-full flex md:justify-start mb-6 md:mb-8">
            <img
              src={logoPath}
              alt="stockflow Logo"
              width={210}
              className="h-10 md:h-12 w-auto max-w-[180px] md:max-w-[210px]"
            />
          </div>

          {/* Tabs + Form — wide of parent */}

          <Tabs value={tab} onValueChange={setTab}>
            <div className="w-full min-w-0 max-w-md">
              <TabsList className="w-full grid grid-cols-3 md:inline-flex md:mb-6">
                <TabsTrigger value="signin" className="text-sm md:text-sm truncate">
                  {t('auth.signin:title')}
                </TabsTrigger>
                <TabsTrigger value="signup" className="text-sm md:text-sm truncate">
                  {t('auth.signup:title')}
                </TabsTrigger>
                <TabsTrigger value="forgotPassword" className="text-sm md:text-sm truncate min-w-0">
                  {t('auth.forgot-password:title')}
                </TabsTrigger>
              </TabsList>
            </div>
            <div className="w-full min-w-0">
              <TabsContent value="signin" className="w-full">
                <SigninForm />
              </TabsContent>
              <TabsContent value="signup" className="w-full">
                <SignupForm setTab={setTab} />
              </TabsContent>
              <TabsContent value="forgotPassword" className="w-full">
                <ForgotPasswordForm setTab={setTab} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Right: auth image — hidden below md (max-md:hidden), visible at md+ (md:flex) */}
      <div
        className="max-md:hidden md:flex flex-1 shrink-0 h-screen overflow-hidden items-end"
        aria-hidden="true"
      >
        <div className="w-full h-full p-6">
          <div className="w-full h-full rounded-3xl overflow-hidden">
            <img src={authPageBgImage} alt="" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      {/* Hint Circle Icon - tighter position on mobile */}
      <Button
        variant="text"
        onClick={() => setHelpSidebarOpen(true)}
        className={`fixed bottom-6 right-6 md:bottom-12 md:right-12 bg-white shadow-lg rounded-full hover:shadow-xl transition-shadow ${
          isOpenHelpSidebar ? 'z-10' : 'z-50'
        }`}
      >
        <HintCircleIcon size={24} className="text-gray-600" />
      </Button>

      <RightHelpSidebar />
      {isOpenHelpSidebar && (
        <div
          className="fixed inset-0 bg-black opacity-20 z-10"
          onClick={() => setHelpSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setHelpSidebarOpen(false);
            }
          }}
          tabIndex={0}
          role="button"
          aria-label="Close sidebar"
        />
      )}
    </div>
  );
}
