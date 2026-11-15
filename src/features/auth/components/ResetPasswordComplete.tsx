import { Button, HintCircleIcon } from '@acme/design-system';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import logoPath from '../../../assets/stockflowLogo.svg';
import { PageDef, PageEnum } from '../../../shared/constants/pageDef';
import RightHelpSidebar from '../../../shared/layout/components/RightHelpSidebar';
import { useUiStore } from '../../../shared/layout/store';
import { HintTooltipAuto } from '../../../shared/parts/HintTooltipByKey';

const heroBackgroundStyle = {
  backgroundRepeat: 'no-repeat',
  backgroundSize: 'cover',
  backgroundImage:
    'linear-gradient(125deg, #ffffff 0%, #ffffff 68%, rgba(255, 255, 255, 0) 68%, rgba(255, 255, 255, 0) 100%), linear-gradient(180deg, #0087CF 0%, #00B8BE 100%)',
};

export default function ResetPasswordComplete() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setHelpSidebarOpen, isOpenHelpSidebar } = useUiStore();

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={heroBackgroundStyle}
    >
      <div className="w-full max-w-3xl px-12 text-left">
        <div className="mb-6">
          <img src={logoPath} alt="stockflow Logo" width={210} className="h-12" />
        </div>
        <h1 className="text-2xl font-bold mb-3">
          <span className="inline-flex items-center gap-1">
            {t('auth.reset-password:complete.title')}
            <HintTooltipAuto i18nKey="auth.reset-password:complete.title" />
          </span>
        </h1>
        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
          {t('auth.reset-password:complete.message')}
        </p>
        <div className="mt-8">
          <Button
            type="button"
            variant="default"
            size="lg"
            onClick={() => navigate({ to: PageDef[PageEnum.LOGIN].path, replace: true })}
          >
            {t('auth.reset-password:complete.signinButton')}
          </Button>
        </div>
      </div>

      <Button
        variant="text"
        onClick={() => setHelpSidebarOpen(true)}
        className="fixed bottom-12 right-12 bg-white shadow-lg rounded-full hover:shadow-xl transition-shadow z-50"
      >
        <HintCircleIcon size={24} className="text-gray-600" />
      </Button>

      <RightHelpSidebar />
      {isOpenHelpSidebar && (
        <div
          className="fixed inset-0 bg-black opacity-20 z-10"
          onClick={() => setHelpSidebarOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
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
