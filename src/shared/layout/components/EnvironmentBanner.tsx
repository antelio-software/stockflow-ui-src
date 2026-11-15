import type { ReactNode } from 'react';

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

function renderWithLinks(text: string): ReactNode[] {
  const parts = text.split(URL_REGEX);
  return parts.map((part) =>
    URL_REGEX.test(part) ? (
      <a
        key={part}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:opacity-80"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}

const ENV_CONFIG: Record<string, { label: string; bgClass: string }> = {
  preview: {
    label:
      '[New StockFlow environment] Note that operations are also applied to the current system.\nCurrent system here: https://app.stockflow.example/',
    bgClass: 'bg-blue-600',
  },
  staging: {
    label: 'Staging environment\nCurrent system here: https://app.stockflow.example/',
    bgClass: 'bg-yellow-500',
  },
  production: {
    label: 'Pre-production environment\nCurrent system here: https://app.stockflow.example/',
    bgClass: 'bg-orange-500',
  },
};

export function isEnvBannerVisible(): boolean {
  const appEnv = import.meta.env.VITE_APP_ENV as string | undefined;
  return !!appEnv && !!ENV_CONFIG[appEnv];
}

export default function EnvironmentBanner() {
  const appEnv = import.meta.env.VITE_APP_ENV as string | undefined;

  if (!appEnv) return null;

  const config = ENV_CONFIG[appEnv];
  if (!config) return null;

  return (
    <>
      <div
        className={`fixed top-0 left-0 right-0 z-[100] ${config.bgClass} text-white text-center text-sm font-bold py-1 select-none whitespace-pre-line`}
        id="env-banner"
      >
        {renderWithLinks(config.label)}
      </div>
      <div className="invisible whitespace-pre-line text-sm font-bold py-1">{config.label}</div>
    </>
  );
}
