import { Button, ViewMenuIcon } from '@acme/design-system';
import { Outlet } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import FeedbackFab from '../../../shared/layout/components/FeedbackFab';
import Header from '../../../shared/layout/components/Header';
import LeftMenuSidebar from '../../../shared/layout/components/LeftMenuSidebar';
import RightHelpSidebar from '../../../shared/layout/components/RightHelpSidebar';
import { useGlobalStickyDataTableHeader } from '../../../shared/layout/hooks/useGlobalStickyDataTableHeader';
import { useUiStore } from '../../../shared/layout/store';

export default function Authenticated() {
  const { setMenuSidebarOpen } = useUiStore();
  const { t } = useTranslation();
  useGlobalStickyDataTableHeader();

  return (
    <div className="min-h-screen bg-gray-100">
      {}
      <style>{`
        body [data-slot='dialog-overlay'] {
          z-index: 65;
        }

        body [data-slot='dialog-content'] {
          z-index: 70;
        }
      `}</style>

      <LeftMenuSidebar />

      {}
      <div className="pl-4 pr-4 py-8 md:pl-20">
        <div className="max-w-[1920px] mx-auto">
          {}
          <Header />

          {}
          <main>
            <Outlet />
          </main>
        </div>
      </div>
      <RightHelpSidebar />

      {}
      <Button
        type="button"
        variant="default"
        onClick={() => setMenuSidebarOpen(true)}
        className="fixed bottom-6 right-6 z-[50] max-md:flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg hover:bg-primary/90 md:hidden"
        aria-label={t('common:header.openMenu')}
      >
        <ViewMenuIcon className="h-6 w-6" />
      </Button>

      {}
      <FeedbackFab />
    </div>
  );
}
